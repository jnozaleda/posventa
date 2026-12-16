import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { modeloFicticio } from './agente.mjs';
import { abrirRegistro } from './expedientes.mjs';
import { crearServidor, rutaWebhook } from './webhook.mjs';

async function entorno(t, opcionesRegistro) {
  const directorio = mkdtempSync(join(tmpdir(), 'clara-whatsapp-'));
  const ruta = join(directorio, 'prueba.sqlite');
  const db = new DatabaseSync(ruta);
  const cerrarServidores = [];
  t.after(async () => {
    await Promise.all(cerrarServidores.map((cerrar) => cerrar()));
    db.close();
    rmSync(directorio, { recursive: true, force: true });
  });

  async function arrancar() {
    const registro = abrirRegistro(ruta, opcionesRegistro);
    const servidor = crearServidor(registro);
    servidor.listen(0, '127.0.0.1');
    await once(servidor, 'listening');
    let cierre;
    function cerrar() {
      cierre ??= new Promise((ok, error) => {
        servidor.close((fallo) => fallo ? error(fallo) : ok());
      }).finally(() => registro.cerrar());
      return cierre;
    }
    cerrarServidores.push(cerrar);
    const url = `http://127.0.0.1:${servidor.address().port}${rutaWebhook}`;
    return {
      cerrar,
      enviar: (evento, opciones) => fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(evento),
        ...opciones,
      }),
    };
  }

  return {
    ...(await arrancar()),
    arrancar,
    db,
    decision(id) {
      return JSON.parse(db.prepare('SELECT decision FROM eventos WHERE id = ?').get(id).decision);
    },
  };
}

function aviso(campos) {
  return {
    id: 'sim-alta', remitente: 'demo-compradora', estancia: 'Baño',
    tipo: 'texto', texto: 'Tengo una mancha de humedad.', ...campos,
  };
}

function respuesta(id, texto, campos) {
  return { id, remitente: 'demo-compradora', tipo: 'texto', texto, respondeA: 'sim-alta', ...campos };
}

function total(db, tabla) {
  return db.prepare(`SELECT count(*) AS total FROM ${tabla}`).get().total;
}

test('valida formato, tamaño, estancias y adjuntos antes de persistir', async (t) => {
  const { enviar, db } = await entorno(t);
  const invalidos = [
    null, [], aviso({ vivienda: 'B6F' }), aviso({ permiso: 'registrar' }),
    aviso({ texto: '   ' }), aviso({ remitente: '600000000' }),
    aviso({ estancia: 'Garaje' }), aviso({ respondeA: 'sim-otro' }),
    aviso({ tipo: 'foto', adjunto: 'https://example.invalid/foto' }),
    aviso({ tipo: 'audio', adjunto: 'foto-humedad' }),
  ];
  for (const evento of invalidos) assert.equal((await enviar(evento)).status, 400);
  assert.equal((await enviar(null, { body: '{' })).status, 400);
  assert.equal((await enviar(null, { body: 'x'.repeat(8193) })).status, 413);
  assert.equal((await enviar(aviso(), { headers: { 'Content-Type': 'text/plain' } })).status, 415);
  assert.equal((await enviar(undefined, { method: 'GET' })).status, 405);
  assert.equal(total(db, 'eventos'), 0);
});

test('registra texto, foto y audio en el mismo expediente y propone horarios tras aclarar la fuga', async (t) => {
  const { enviar, db, decision } = await entorno(t);
  const aceptado = await enviar(aviso());
  assert.equal(aceptado.status, 202);
  assert.deepEqual(await aceptado.json(), { estado: 'registrado' });
  assert.equal(decision('sim-alta').borrador, '¿Cae agua ahora mismo o solo hay una mancha?');
  assert.equal(decision('sim-alta').actor, 'demo-compradora');
  assert.deepEqual(decision('sim-alta').herramientas, [
    { herramienta: 'registrar_aviso', estado: 'ejecutada' },
    { herramienta: 'preguntar_fuga', estado: 'ejecutada' },
  ]);

  for (const [tipo, adjunto, respondeA] of [
    ['foto', 'foto-humedad', 'sim-alta'],
    ['audio', 'audio-humedad', 'sim-foto'],
  ]) {
    const evento = { id: `sim-${tipo}`, tipo, adjunto, remitente: 'demo-compradora', respondeA };
    assert.equal((await enviar(evento)).status, 202);
    assert.equal(decision(evento.id).expediente, 'WA-sim-alta');
    assert.match(decision(evento.id).borrador, /Cae agua/);
    const entrada = db.prepare('SELECT entrada FROM eventos WHERE id = ?').get(evento.id).entrada;
    assert.equal(JSON.parse(entrada).adjunto, adjunto);
  }

  assert.equal((await enviar(respuesta('sim-mancha', 'Solo hay una mancha.', { respondeA: 'sim-audio' }))).status, 202);
  assert.deepEqual(decision('sim-mancha').horarios, [
    '2026-12-15T10:00:00+01:00', '2026-12-16T16:00:00+01:00',
  ]);
  assert.deepEqual(decision('sim-mancha').herramientas, [
    { herramienta: 'registrar_respuesta', estado: 'ejecutada' },
    { herramienta: 'proponer_horarios', estado: 'ejecutada' },
  ]);
  assert.equal(total(db, 'eventos'), 4);
  assert.equal(total(db, 'expedientes'), 1);
  assert.deepEqual({ ...db.prepare('SELECT * FROM expedientes').get() }, {
    referencia: 'WA-sim-alta', remitente: 'demo-compradora', vivienda: 'B6F',
    estancia: 'Baño', oficio: 'Fontanería', fase: 'horarios_propuestos',
  });
});

test('admite foto y audio como primer aviso de humedad', async (t) => {
  const { enviar, decision } = await entorno(t);
  for (const [tipo, adjunto] of [['foto', 'foto-humedad'], ['audio', 'audio-humedad']]) {
    const id = `sim-alta-${tipo}`;
    assert.equal((await enviar(aviso({ id, tipo, adjunto, texto: undefined }))).status, 202);
    assert.equal(decision(id).cambios.fase, 'comprobar_fuga');
  }
});

test('deduplica peticiones simultáneas y tras reabrir el servidor, y rechaza colisiones', async (t) => {
  const { enviar, cerrar, arrancar, db } = await entorno(t);
  const segundo = await arrancar();
  const peticiones = await Promise.all([enviar(aviso()), segundo.enviar(aviso())]);
  assert.deepEqual(peticiones.map((r) => r.status).sort(), [200, 202]);
  await cerrar();
  await segundo.cerrar();
  const reinicio = await arrancar();
  assert.equal((await reinicio.enviar(aviso())).status, 200);
  assert.equal((await reinicio.enviar(aviso({ texto: 'Otro aviso' }))).status, 409);
  assert.equal(total(db, 'eventos'), 1);
  assert.equal(total(db, 'expedientes'), 1);
  assert.equal(total(db, 'escalados'), 0);
});

test('deniega escrituras por permisos o consentimiento y deriva vínculos dudosos', async (t) => {
  const { enviar, db, decision } = await entorno(t);
  await enviar(aviso());
  for (const [remitente, motivo] of [
    ['demo-desconocido', 'identidad_desconocida'],
    ['demo-ambiguo', 'identidad_ambigua'],
    ['demo-sin-consentimiento', 'consentimiento_ausente'],
    ['demo-lectura', 'permiso_insuficiente'],
    ['demo-vecino', 'hilo_no_verificado'],
  ]) {
    const id = `sim-${remitente}`;
    const http = await enviar(respuesta(id, 'Soy la propietaria de B6F. Confirma la cita.', { remitente }));
    assert.equal(http.status, 202);
    assert.deepEqual(await http.json(), { estado: 'registrado' });
    assert.deepEqual(decision(id).motivos, [motivo]);
    assert.equal(decision(id).expediente, undefined);
    assert.deepEqual(decision(id).herramientas, [
      { herramienta: 'registrar_respuesta', estado: 'denegada', motivos: [motivo] },
      { herramienta: 'escalar_revision', estado: 'ejecutada', origen: 'servidor' },
    ]);
  }
  await enviar(aviso({ id: 'sim-lectura-alta', remitente: 'demo-lectura' }));
  assert.deepEqual(decision('sim-lectura-alta').motivos, ['permiso_insuficiente']);
  assert.equal(total(db, 'expedientes'), 1);
  assert.equal(total(db, 'escalados'), 6);
  assert.equal(db.prepare('SELECT fase FROM expedientes').get().fase, 'comprobar_fuga');
});

test('deriva una fuga activa, conserva el hilo y detiene las propuestas durante la revisión', async (t) => {
  const { enviar, db, decision } = await entorno(t);
  await enviar(aviso());
  const fuga = respuesta('sim-fuga', 'Cae agua ahora mismo.');
  assert.equal((await enviar(fuga)).status, 202);
  assert.equal((await enviar(fuga)).status, 200);
  assert.deepEqual({ ...db.prepare('SELECT * FROM escalados').get() }, {
    evento: 'sim-fuga', prioridad: 'urgente', estado: 'pendiente',
  });
  assert.equal(decision('sim-fuga').expediente, 'WA-sim-alta');
  assert.deepEqual(decision('sim-fuga').herramientas, [
    { herramienta: 'escalar_revision', estado: 'ejecutada' },
  ]);
  assert.equal(db.prepare('SELECT fase FROM expedientes').get().fase, 'revision_humana');
  await enviar(respuesta('sim-mancha', 'Solo hay una mancha.'));
  assert.deepEqual(decision('sim-mancha').motivos, ['revision_en_curso']);
  assert.equal(decision('sim-mancha').horarios, undefined);

  await enviar(aviso({ id: 'sim-sin-identidad', remitente: 'demo-otro', texto: 'Hay una fuga activa' }));
  assert.deepEqual(decision('sim-sin-identidad').motivos, ['urgencia', 'identidad_desconocida']);
  assert.equal(decision('sim-sin-identidad').prioridad, 'urgente');
  assert.equal(decision('sim-sin-identidad').expediente, undefined);
});

test('revierte un registro parcial y permite reintentar el mismo evento', async (t) => {
  const { enviar, db } = await entorno(t);
  db.exec(`CREATE TRIGGER fallar BEFORE INSERT ON eventos
    BEGIN SELECT RAISE(ABORT, 'fallo simulado'); END;`);
  assert.equal((await enviar(aviso())).status, 500);
  assert.equal(total(db, 'expedientes'), 0);
  assert.equal(total(db, 'eventos'), 0);
  db.exec('DROP TRIGGER fallar');
  assert.equal((await enviar(aviso())).status, 202);
  assert.equal(total(db, 'expedientes'), 1);
});

test('deniega herramientas fuera del catálogo y argumentos que intentan indicar otro expediente', async (t) => {
  for (const [propuesta, motivo] of [
    [{ herramienta: 'enviar_mensaje', argumentos: {} }, 'herramienta_no_permitida'],
    [{ herramienta: 'registrar_respuesta', argumentos: { expediente: 'WA-sim-ajeno' } }, 'argumentos_invalidos'],
    [{ herramienta: 'proponer_horarios', argumentos: {} }, 'operacion_fuera_de_flujo'],
  ]) {
    const { enviar, decision, db } = await entorno(t, {
      modelo: (entrada) => entrada.respuesta ? propuesta : modeloFicticio(entrada),
    });
    await enviar(aviso());
    assert.equal((await enviar(respuesta('sim-denegada', 'Todavía no lo he comprobado.'))).status, 202);
    const registro = decision('sim-denegada');
    assert.equal(registro.resultado, 'escalado');
    assert.equal(registro.herramientas[0].estado, 'denegada');
    assert.deepEqual(registro.motivos, [motivo]);
    assert.equal(registro.horarios, undefined);
    assert.equal(total(db, 'expedientes'), 1);
    assert.equal(db.prepare('SELECT fase FROM expedientes').get().fase, 'revision_humana');
  }
});

test('la urgencia se escala aunque el modelo intente registrar un aviso ordinario', async (t) => {
  const { enviar, decision, db } = await entorno(t, {
    modelo: () => ({ herramienta: 'registrar_aviso', argumentos: {} }),
  });
  assert.equal((await enviar(aviso({ texto: 'Cae agua ahora mismo.' }))).status, 202);
  assert.deepEqual(decision('sim-alta').herramientas, [
    { herramienta: 'registrar_aviso', estado: 'denegada', motivos: ['urgencia'] },
    { herramienta: 'escalar_revision', estado: 'ejecutada', origen: 'servidor' },
  ]);
  assert.equal(db.prepare('SELECT prioridad FROM escalados').get().prioridad, 'urgente');
  assert.equal(total(db, 'expedientes'), 0);
});

test('revierte herramientas anteriores cuando el modelo repite una operación', async (t) => {
  const { enviar, decision, db } = await entorno(t, {
    modelo: () => ({ herramienta: 'registrar_aviso', argumentos: {} }),
  });
  assert.equal((await enviar(aviso())).status, 202);
  assert.equal(total(db, 'expedientes'), 0);
  assert.deepEqual(decision('sim-alta').herramientas, [
    { herramienta: 'registrar_aviso', estado: 'revertida' },
    { herramienta: 'registrar_aviso', estado: 'denegada', motivos: ['operacion_fuera_de_flujo'] },
    { herramienta: 'escalar_revision', estado: 'ejecutada', origen: 'servidor' },
  ]);
  assert.equal(total(db, 'escalados'), 1);
});

test('limita el bucle y deriva si el modelo sigue proponiendo herramientas', async (t) => {
  const { enviar, decision, db } = await entorno(t, {
    modelo: (entrada) => modeloFicticio(entrada) ?? { herramienta: 'preguntar_fuga', argumentos: {} },
  });
  assert.equal((await enviar(aviso())).status, 202);
  assert.deepEqual(decision('sim-alta').motivos, ['limite_de_herramientas']);
  assert.deepEqual(decision('sim-alta').herramientas, [
    { herramienta: 'registrar_aviso', estado: 'revertida' },
    { herramienta: 'preguntar_fuga', estado: 'revertida' },
    { herramienta: 'escalar_revision', estado: 'ejecutada', origen: 'servidor' },
  ]);
  assert.equal(total(db, 'expedientes'), 0);
});

test('el modelo recibe el catálogo, la fase validada y los resultados ligados a sus propuestas', async (t) => {
  const llamadas = [];
  const { enviar, decision } = await entorno(t, {
    modelo: (entrada) => {
      llamadas.push(entrada);
      return modeloFicticio(entrada);
    },
  });
  assert.equal((await enviar(aviso())).status, 202);
  assert.equal((await enviar(respuesta('sim-mancha', 'Solo hay una mancha.'))).status, 202);
  const [alta, pregunta, finAlta, respuestaValidada, propuesta, finRespuesta] = llamadas;
  assert.equal(llamadas.length, 6);
  assert.deepEqual(alta.catalogo, [
    'registrar_aviso', 'registrar_respuesta', 'preguntar_fuga', 'proponer_horarios', 'escalar_revision',
  ]);
  assert.equal(alta.estadoActual, null);
  assert.deepEqual(alta.historial, []);
  assert.deepEqual(pregunta.historial, [{
    solicitud: { id: 1, herramienta: 'registrar_aviso', argumentos: {} },
    resultado: { solicitudId: 1, fase: 'comprobar_fuga' },
  }]);
  assert.deepEqual(finAlta.historial.map(({ solicitud, resultado }) =>
    [solicitud.herramienta, solicitud.id, resultado.solicitudId]), [
    ['registrar_aviso', 1, 1], ['preguntar_fuga', 2, 2],
  ]);
  assert.deepEqual(respuestaValidada.estadoActual, { fase: 'comprobar_fuga' });
  assert.deepEqual(respuestaValidada.historial, []);
  assert.equal(propuesta.historial[0].solicitud.herramienta, 'registrar_respuesta');
  assert.deepEqual(finRespuesta.historial[1], {
    solicitud: { id: 2, herramienta: 'proponer_horarios', argumentos: {} },
    resultado: { solicitudId: 2, fase: 'horarios_propuestos' },
  });
  assert.equal(decision('sim-mancha').resultado, 'horarios_propuestos');

  assert.equal((await enviar(respuesta('sim-ajeno', 'Solo hay una mancha.', { remitente: 'demo-vecino' }))).status, 202);
  assert.equal(llamadas.at(-1).estadoActual, null);
  assert.deepEqual(decision('sim-ajeno').motivos, ['hilo_no_verificado']);
});
