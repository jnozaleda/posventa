import { DatabaseSync } from 'node:sqlite';
import { catalogoHerramientas, ejecutarAgente, modeloFicticio } from './agente.mjs';
import { evaluarMensaje, validarEvento } from './evento.mjs';

const viviendas = {
  B6F: { id: 'B6F', promocion: 'Las Encinas', edificio: 'B', unidad: '6ºF' },
  A1B: { id: 'A1B', promocion: 'Las Encinas', edificio: 'A', unidad: '1ºB' },
};

const contactos = new Map([
  ['demo-compradora', [{ vivienda: viviendas.B6F, permiso: 'registrar', consentimiento: true }]],
  ['demo-vecino', [{ vivienda: viviendas.A1B, permiso: 'registrar', consentimiento: true }]],
  ['demo-lectura', [{ vivienda: viviendas.B6F, permiso: 'consultar', consentimiento: true }]],
  ['demo-sin-consentimiento', [{ vivienda: viviendas.B6F, permiso: 'registrar', consentimiento: false }]],
  ['demo-ambiguo', [{ vivienda: viviendas.B6F }, { vivienda: viviendas.A1B }]],
]);

const preguntaFuga = '¿Cae agua ahora mismo o solo hay una mancha?';
const horarios = ['2026-12-15T10:00:00+01:00', '2026-12-16T16:00:00+01:00'];

export function abrirRegistro(ruta, { modelo = modeloFicticio } = {}) {
  const db = new DatabaseSync(ruta);
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS expedientes (
      referencia TEXT PRIMARY KEY,
      remitente TEXT NOT NULL,
      vivienda TEXT NOT NULL,
      estancia TEXT NOT NULL,
      oficio TEXT NOT NULL,
      fase TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS eventos (
      id TEXT PRIMARY KEY,
      remitente TEXT NOT NULL,
      entrada TEXT NOT NULL,
      expediente TEXT REFERENCES expedientes(referencia),
      decision TEXT NOT NULL,
      recibido TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS escalados (
      evento TEXT PRIMARY KEY REFERENCES eventos(id),
      prioridad TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'pendiente'
    );
  `);

  const buscarEvento = db.prepare('SELECT entrada FROM eventos WHERE id = ?');
  const buscarHilo = db.prepare(`
    SELECT expedientes.* FROM eventos JOIN expedientes ON expedientes.referencia = eventos.expediente
    WHERE eventos.id = ? AND expedientes.remitente = ? AND expedientes.vivienda = ?
  `);
  const guardarExpediente = db.prepare('INSERT INTO expedientes VALUES (?, ?, ?, ?, ?, ?)');
  const cambiarFase = db.prepare('UPDATE expedientes SET fase = ? WHERE referencia = ?');
  const guardarEvento = db.prepare(`
    INSERT INTO eventos (id, remitente, entrada, expediente, decision) VALUES (?, ?, ?, ?, ?)
  `);
  const guardarEscalado = db.prepare('INSERT INTO escalados (evento, prioridad) VALUES (?, ?)');

  function decidir(evento) {
    const triaje = evaluarMensaje(evento);
    const coincidencias = contactos.get(evento.remitente) ?? [];
    const motivos = triaje.urgente ? ['urgencia'] : [];
    const [contacto] = coincidencias;
    let expediente;

    // La autorización se aplica antes de resolver el hilo o ejecutar herramientas.
    if (coincidencias.length !== 1) {
      motivos.push(coincidencias.length ? 'identidad_ambigua' : 'identidad_desconocida');
    } else if (!contacto.consentimiento) {
      motivos.push('consentimiento_ausente');
    } else if (contacto.permiso !== 'registrar') {
      motivos.push('permiso_insuficiente');
    } else if (evento.respondeA) {
      expediente = buscarHilo.get(evento.respondeA, evento.remitente, contacto.vivienda.id);
      if (!expediente) motivos.push('hilo_no_verificado');
      if (expediente?.fase === 'revision_humana') motivos.push('revision_en_curso');
    }

    let decision;
    function derivar(razones) {
      const faseAnterior = expediente?.fase;
      if (expediente && faseAnterior !== 'revision_humana') {
        cambiarFase.run('revision_humana', expediente.referencia);
      }
      return {
        resultado: 'escalado', motivos: razones, prioridad: triaje.urgente ? 'urgente' : 'normal',
        expediente: expediente?.referencia,
        cambios: expediente && faseAnterior !== 'revision_humana'
          ? { faseAnterior, fase: 'revision_humana' } : {},
      };
    }

    function ejecutarHerramienta(propuesta) {
      const nombre = propuesta?.herramienta;
      const herramienta = catalogoHerramientas.includes(nombre) ? nombre : 'desconocida';
      const denegar = (motivo) => ({
        denegacion: motivo,
        auditoria: { herramienta, estado: 'denegada', motivos: [...new Set([...motivos, motivo])] },
      });
      const argumentos = propuesta?.argumentos;
      // Las herramientas operan únicamente sobre el evento y el expediente
      // resueltos por el servidor. No admiten identificadores ni permisos del modelo.
      if (herramienta === 'desconocida') return denegar('herramienta_no_permitida');
      if (!argumentos || Object.getPrototypeOf(argumentos) !== Object.prototype
          || Object.keys(argumentos).length !== 0) return denegar('argumentos_invalidos');

      const auditoria = { herramienta, estado: 'ejecutada' };
      if (herramienta === 'escalar_revision') {
        if (!motivos.length) return denegar('escalado_no_justificado');
        decision = derivar(motivos);
        return { auditoria, escalado: true };
      }
      if (motivos.length) return denegar(motivos[0]);

      const fase = expediente?.fase ?? decision?.cambios.fase;
      const registroCompleto = ['registrado', 'respuesta_registrada'].includes(decision?.resultado);
      switch (herramienta) {
        case 'registrar_aviso':
          if (decision || evento.respondeA) return denegar('operacion_fuera_de_flujo');
          decision = registrarAviso(evento, contacto, triaje);
          break;
        case 'registrar_respuesta':
          if (decision || !expediente) return denegar('operacion_fuera_de_flujo');
          decision = {
            resultado: 'respuesta_registrada', motivos: ['hilo_validado'],
            expediente: expediente.referencia, cambios: {},
          };
          break;
        case 'preguntar_fuga':
          if (!registroCompleto || fase !== 'comprobar_fuga' || decision.borrador) {
            return denegar('operacion_fuera_de_flujo');
          }
          decision.borrador = preguntaFuga;
          if (expediente) decision.motivos = ['fuga_sin_aclarar'];
          break;
        case 'proponer_horarios':
          if (!registroCompleto || !expediente || fase !== 'comprobar_fuga' || !triaje.manchaSinFuga) {
            return denegar('operacion_fuera_de_flujo');
          }
          cambiarFase.run('horarios_propuestos', expediente.referencia);
          decision = {
            resultado: 'horarios_propuestos', motivos: ['mancha_sin_fuga'],
            expediente: expediente.referencia, horarios,
            cambios: { faseAnterior: fase, fase: 'horarios_propuestos' },
          };
          break;
      }
      return { auditoria, fase: decision.cambios.fase ?? fase };
    }

    db.exec('SAVEPOINT herramientas');
    const { herramientas, denegacion } = ejecutarAgente({
      modelo,
      entrada: {
        respuesta: Boolean(evento.respondeA),
        triaje,
        estadoActual: expediente ? { fase: expediente.fase } : null,
      },
      ejecutarHerramienta,
    });
    if (denegacion) {
      db.exec('ROLLBACK TO herramientas');
      for (const herramienta of herramientas) {
        if (herramienta.estado === 'ejecutada') herramienta.estado = 'revertida';
      }
      decision = derivar([...new Set([...motivos, denegacion])]);
      herramientas.push({ herramienta: 'escalar_revision', estado: 'ejecutada', origen: 'servidor' });
    }
    db.exec('RELEASE herramientas');
    return { ...decision, herramientas };
  }

  function registrarAviso(evento, contacto, triaje) {
    const referencia = `WA-${evento.id}`;
    const oficio = triaje.posibleHumedad ? 'Fontanería' : 'Revisión general';
    const fase = triaje.posibleHumedad ? 'comprobar_fuga' : 'registrado';
    guardarExpediente.run(referencia, evento.remitente, contacto.vivienda.id, evento.estancia, oficio, fase);
    return {
      resultado: 'registrado', motivos: ['alta_validada'], expediente: referencia,
      cambios: { vivienda: contacto.vivienda, estancia: evento.estancia, oficio, fase },
    };
  }

  return {
    recibir(datos) {
      const evento = validarEvento(datos);
      const entrada = JSON.stringify(evento);
      // La deduplicación, el expediente, la auditoría y la revisión se
      // confirman juntos. Otra conexión debe esperar a que acabe la transacción.
      db.exec('BEGIN IMMEDIATE');
      try {
        const previo = buscarEvento.get(evento.id);
        const estado = previo ? (previo.entrada === entrada ? 'duplicado' : 'conflicto') : 'registrado';
        if (!previo) {
          const decision = decidir(evento);
          guardarEvento.run(evento.id, evento.remitente, entrada, decision.expediente ?? null,
            JSON.stringify({ actor: evento.remitente, ...decision }));
          if (decision.resultado === 'escalado') guardarEscalado.run(evento.id, decision.prioridad);
        }
        db.exec('COMMIT');
        return estado;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    cerrar: () => db.close(),
  };
}
