const estancias = new Set([
  'Baño', 'Cocina', 'Salón', 'Dormitorio', 'Terraza', 'Zona común', 'Otro lugar',
]);

// Los adjuntos son referencias a ejemplos locales. El audio tiene una
// transcripción prefijada para simular el resultado de ese paso.
const adjuntos = new Map([
  ['foto-humedad', { tipo: 'foto', descripcion: 'Mancha de humedad' }],
  ['audio-humedad', { tipo: 'audio', descripcion: 'Hay una mancha de humedad en el techo.' }],
]);

export class EventoInvalido extends Error {}

export function validarEvento(datos) {
  const campos = ['id', 'remitente', 'tipo', 'texto', 'adjunto', 'estancia', 'respondeA'];
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)
      || Object.keys(datos).some((campo) => !campos.includes(campo))) {
    throw new EventoInvalido();
  }
  const { id, remitente, tipo, texto, adjunto, estancia, respondeA } = datos;
  const esId = (valor, prefijo) => typeof valor === 'string'
    && valor.startsWith(prefijo) && /^[a-z0-9-]{5,64}$/.test(valor)
    && valor.length > prefijo.length;
  if (!esId(id, 'sim-') || !esId(remitente, 'demo-')
      || !['texto', 'foto', 'audio'].includes(tipo)
      || (texto !== undefined && (typeof texto !== 'string' || texto.length > 1500))
      || (tipo === 'texto' ? adjunto !== undefined || !texto?.trim()
        : adjuntos.get(adjunto)?.tipo !== tipo)
      || (respondeA === undefined ? !estancias.has(estancia)
        : !esId(respondeA, 'sim-') || respondeA === id || estancia !== undefined)) {
    throw new EventoInvalido();
  }
  return { id, remitente, tipo, texto: texto?.trim() || null, adjunto: adjunto ?? null,
    estancia: estancia ?? null, respondeA: respondeA ?? null };
}

export function evaluarMensaje(evento) {
  const texto = [evento.texto, adjuntos.get(evento.adjunto)?.descripcion]
    .filter(Boolean).join(' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const manchaSinFuga = evento.tipo === 'texto'
    && /^(solo hay una mancha|no hay fuga activa|no cae agua)[.!]?$/.test(texto);
  return {
    manchaSinFuga,
    posibleHumedad: /\b(humedad|mancha|gotera|fuga|gotea)\b/.test(texto),
    urgente: !manchaSinFuga && /\b(fuga activa|cae agua|sale agua|inund\w*|humo|chispas|olor a gas|urgente|emergencia)\b/.test(texto),
  };
}
