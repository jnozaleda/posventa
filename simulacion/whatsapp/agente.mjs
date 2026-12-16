const maximoHerramientas = 2;

export const catalogoHerramientas = Object.freeze([
  'registrar_aviso', 'registrar_respuesta', 'preguntar_fuga', 'proponer_horarios', 'escalar_revision',
]);

export function modeloFicticio({ respuesta, triaje, estadoActual, historial, catalogo }) {
  const ultimoTurno = historial.at(-1);
  let herramienta;
  if (!ultimoTurno) {
    herramienta = triaje.urgente ? 'escalar_revision'
      : respuesta ? 'registrar_respuesta' : 'registrar_aviso';
  } else if (['registrar_aviso', 'registrar_respuesta'].includes(ultimoTurno.solicitud.herramienta)
      && ultimoTurno.resultado.fase === 'comprobar_fuga') {
    herramienta = estadoActual?.fase === 'comprobar_fuga' && triaje.manchaSinFuga
      ? 'proponer_horarios' : 'preguntar_fuga';
  }
  return catalogo.includes(herramienta) ? { herramienta, argumentos: {} } : null;
}

export function ejecutarAgente({ modelo, entrada, ejecutarHerramienta }) {
  const herramientas = [];
  const historial = [];
  for (let paso = 0; paso <= maximoHerramientas; paso++) {
    const contexto = structuredClone({ ...entrada, historial });
    const propuesta = modelo({ ...contexto, catalogo: catalogoHerramientas });
    if (propuesta === null) {
      return { herramientas, denegacion: herramientas.length ? undefined : 'sin_propuesta' };
    }
    if (paso === maximoHerramientas) return { herramientas, denegacion: 'limite_de_herramientas' };
    const resultado = ejecutarHerramienta(propuesta);
    herramientas.push(resultado.auditoria);
    if (resultado.denegacion || resultado.escalado) {
      return { herramientas, denegacion: resultado.denegacion };
    }
    const id = paso + 1;
    historial.push({
      solicitud: { id, herramienta: propuesta.herramienta, argumentos: {} },
      resultado: { solicitudId: id, fase: resultado.fase },
    });
  }
}
