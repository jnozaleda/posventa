# Simulación local de WhatsApp

Webhook de pruebas de Obra Clara para el alcance inicial de [#20](https://github.com/jnozaleda/posventa/issues/20). Usa las estancias y el vocabulario de la demo, con un registro SQLite separado de la aplicación del navegador. Requiere Node.js 24 y usa únicamente módulos de Node.

Desde la raíz del repositorio, ejecuta las pruebas con:

```sh
node --test simulacion/whatsapp/webhook.test.mjs
```

Para recorrer el flujo manualmente, arranca el servidor en `127.0.0.1:3030`:

```sh
node simulacion/whatsapp/webhook.mjs
```

Desde otra terminal, registra una foto de humedad. El remitente es el identificador de un contacto ficticio que el servidor vincula a una vivienda de Las Encinas.

```sh
curl -i http://127.0.0.1:3030/simulacion/whatsapp/webhook \
  -H 'Content-Type: application/json' \
  -d '{"id":"sim-humedad","remitente":"demo-compradora","tipo":"foto","adjunto":"foto-humedad","estancia":"Baño"}'
```

El evento devuelve HTTP 202. Repetirlo devuelve HTTP 200 y reutilizar el identificador con datos distintos devuelve HTTP 409. Estas respuestas solo confirman la recepción técnica. El borrador de Clara pregunta si cae agua en ese momento.

Para continuar el mismo expediente, envía una respuesta que apunte al aviso anterior:

```sh
curl -i http://127.0.0.1:3030/simulacion/whatsapp/webhook \
  -H 'Content-Type: application/json' \
  -d '{"id":"sim-respuesta","remitente":"demo-compradora","tipo":"texto","texto":"Solo hay una mancha.","respondeA":"sim-humedad"}'
```

La decisión registra dos horarios ficticios. En otra prueba puedes contestar «Cae agua ahora mismo» con un identificador nuevo y comprobar que el expediente pasa a revisión urgente. Para probar un audio, usa `"tipo":"audio","adjunto":"audio-humedad"`. La transcripción de ese ejemplo está prefijada en el servidor.

La base local `whatsapp-simulacion.sqlite` se crea en el directorio desde el que arrancas el servidor. Puedes inspeccionar las decisiones y la cola de revisión en modo de solo lectura:

```sh
node --input-type=module <<'JS'
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('whatsapp-simulacion.sqlite', { readOnly: true });
console.table(db.prepare('SELECT id, expediente, decision FROM eventos ORDER BY rowid').all());
console.table(db.prepare('SELECT evento, prioridad, estado FROM escalados').all());
db.close();
JS
```

## Bucle del agente

El modelo ficticio recibe el catálogo de herramientas, las señales calculadas a partir del aviso y la fase del expediente si el servidor ha validado el vínculo. En cada iteración recibe también el historial de propuestas ejecutadas y sus resultados, emparejados por identificador dentro del evento. Por ejemplo, propone registrar el aviso y, tras recibir el resultado, propone preparar la pregunta sobre la fuga. Al registrar una respuesta que aclara que solo hay una mancha, puede proponer consultar los horarios ficticios. El turno finaliza cuando el modelo deja de proponer herramientas, con un máximo de dos por evento.

El servidor resuelve la identidad y el expediente, valida cada propuesta contra el catálogo y comprueba el consentimiento, los permisos y el estado del flujo. Las herramientas usan el contexto del servidor. Una propuesta puede quedar denegada por intentar pasar un expediente como argumento, actuar fuera del flujo o saltarse la revisión humana. En esos casos, el servidor revierte los efectos de las herramientas de ese evento y registra una revisión pendiente. La columna `decision` conserva la secuencia de herramientas con su resultado.

## Alcance

- El servidor comprueba identidad ficticia, consentimiento y permiso antes de dar de alta un expediente o adjuntar una respuesta. Resuelve la vivienda con sus propios datos y coteja cada respuesta con el remitente y la vivienda del expediente.
- Las urgencias, los vínculos dudosos y los accesos sin permiso se guardan en la cola local de revisión. El registro conserva el actor, el motivo, el resultado y los cambios. El equipo puede consultar la cola en SQLite.
- El triaje utiliza reglas de demostración y los adjuntos son referencias a ejemplos prefijados. Los horarios son propuestas locales. La simulación carece de reservas, interfaz de revisión, autenticación de un proveedor y validación de requisitos de WhatsApp Business. Usa exclusivamente datos ficticios.
