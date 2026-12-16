import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { EventoInvalido } from './evento.mjs';
import { abrirRegistro } from './expedientes.mjs';

export const rutaWebhook = '/simulacion/whatsapp/webhook';
const maxBytes = 8192;

export function crearServidor(registro) {
  return createServer(async (req, res) => {
    const responder = (codigo, estado) => {
      res.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ estado }));
    };

    if (req.url !== rutaWebhook) return responder(404, 'ruta_desconocida');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return responder(405, 'metodo_no_permitido');
    }
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return responder(415, 'contenido_no_admitido');
    }

    try {
      let bytes = 0;
      const bloques = [];
      for await (const bloque of req) {
        bytes += bloque.length;
        if (bytes > maxBytes) {
          res.setHeader('Connection', 'close');
          responder(413, 'evento_demasiado_grande');
          return;
        }
        bloques.push(bloque);
      }
      let datos;
      try {
        datos = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(bloques)));
      } catch {
        throw new EventoInvalido();
      }
      const estado = registro.recibir(datos);
      return responder({ registrado: 202, duplicado: 200, conflicto: 409 }[estado], estado);
    } catch (error) {
      if (error instanceof EventoInvalido) return responder(400, 'evento_invalido');
      console.error('Error al registrar un evento simulado:', error.code ?? error.name);
      return responder(500, 'error_de_registro');
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const registro = abrirRegistro('whatsapp-simulacion.sqlite');
  const servidor = crearServidor(registro);
  servidor.listen(3030, '127.0.0.1', () => {
    console.log(`Simulación local en http://127.0.0.1:3030${rutaWebhook}`);
  });
  servidor.on('close', () => registro.cerrar());
}
