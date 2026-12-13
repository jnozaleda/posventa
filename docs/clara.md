# Clara · Asistente de posventa para promotoras

[Análisis de mercado y UX](analisis-mercado-ux.md) · [Plan de entregas](tareas.md) · [Prototipo 2.0](https://jnozaleda.github.io/posventa/prototipo/)

## Qué queremos validar

Una promotora debería poder recibir un aviso por correo, coordinar varias reparaciones desde Telegram y saber qué queda pendiente desde la web. El comprador debería conocer siempre el estado, el responsable y el próximo paso sin instalar una aplicación.

La demo actual permite registrar avisos, consultar viviendas y simular horarios en el navegador. El botón Comprador abre un formulario básico. Las integraciones, el portal autenticado y los agentes descritos aquí son propuestas. Las conversaciones y cifras son ficticias.

**Hipótesis comercial.** Frente a los productos centrados en obra, mantenimiento, atención al cliente o garantías, queremos medir cuánto trabajo de coordinación puede asumir Clara de principio a fin. Cinco apuestas orientan el piloto.

1. Agrupar reparaciones compatibles sin perder la trazabilidad por vivienda.
2. Aprovechar el correo habitual de compradores y proveedores y ofrecer conversación móvil al responsable.
3. Reservar la atención del equipo para urgencias, esperas, discrepancias, costes y decisiones sensibles.
4. Vincular defectos recurrentes con ubicaciones, materiales y proveedores para revisar futuras entregas.
5. Demostrar con datos el efecto sobre horas administrativas, desplazamientos y calidad.

La comparación competitiva sigue abierta. El valor diferencial depende del rendimiento del piloto y de contrastar el flujo con las herramientas especializadas.

## Canales y alcance

Estimaciones relativas para planificar. Los costes dependen del volumen, licencias, modelos y proveedores.

| Canal | Destinatario y uso | Complejidad / coste orientativo | Fase |
|---|---|---|---|
| Email | Compradores y proveedores. Avisos, adjuntos, citas y respuestas en el hilo original | Baja a media / bajo | P0 |
| Portal web y QR de entrega | Comprador. Alta guiada y consulta individual desde el móvil | Baja a media / bajo | P0 |
| Telegram Bot | Responsable. Texto, voz, consultas, acciones y alertas | Baja para el bot básico / bajo más IA | P0 |
| Google Calendar o Outlook | Equipo y técnicos. Disponibilidad, reservas y cambios | Baja a media / según cuenta | P0 para el primero y P1 para el segundo |
| WhatsApp Business | Comprador y proveedor. Texto, fotos y voz | Media a alta / variable | P1 |
| Telefonía con IA | Atención por voz | Alta / variable | P2 |

Empezar con el buzón que ya utiliza la promotora. Elegir Microsoft Graph para Microsoft 365 o Gmail API y Google Calendar para Google Workspace según el piloto. Confirmar buzones compartidos, permisos y calendarios antes de integrar. Telegram permite gestionar la operación desde obra sin exigir que los compradores lo utilicen.

## Recorrido del comprador y del proveedor

1. Un comprador escribe al buzón de posventa o accede a su vivienda desde un enlace o QR con verificación de identidad. Puede elegir estancia, describir el problema, adjuntar fotos, indicar disponibilidad y corregir los datos antes del envío.
2. Clara comprueba la vivienda y busca conversaciones existentes. Si falta información, pregunta en el mismo hilo. Si la identidad es dudosa, deriva al equipo antes de revelar datos. Devuelve una referencia y explica el próximo paso.
3. La promotora revisa prioridad, agrupación y horarios. Cada comprador puede confirmar o elegir otro turno. Un cambio conserva el resto de citas compatibles.
4. El proveedor recibe los datos necesarios para su intervención. Desde su futura vista móvil podrá consultar agenda, pedir materiales, aportar presupuesto, fotos y parte firmado.
5. El comprador consulta **Mis incidencias**, **Mis citas**, documentación y garantías, contacta con posventa y valida o rechaza la resolución. Una visita realizada puede dejar una reparación pendiente de recambio. Conservar ambos estados y el historial de reaperturas.

**Ejemplo de simulación para la siguiente demo.** El comprador envía una foto de humedad. Clara pregunta si cae agua en ese momento o si hay una mancha. Si hay peligro, activa el protocolo de urgencias de la promotora. Si procede una cita ordinaria, ofrece martes a las 10:00, miércoles a las 16:00 u otro horario. La respuesta se refleja en la agenda. La simulación de WhatsApp se puede probar antes de contratar el canal.

## Clara en Telegram y en la web

| Situación | Comportamiento esperado |
|---|---|
| Resumen a las 08:00, hora local configurable | 12 avisos nuevos, 3 urgentes, 8 visitas, 14 resueltos y 4 proveedores pendientes. Enlaces a agenda y a dos decisiones, un presupuesto de 850 € y una garantía dudosa. |
| «¿Cómo va Las Encinas?» | Desglosar 28 casos por siguiente paso, por ejemplo 12 pendientes de visita, 8 en reparación, 5 esperando proveedor y 3 en validación. Indicar periodo y permitir abrir los casos. |
| «¿Qué comprador necesita atención?» | Mostrar señales observables como 21 días de espera, cuatro correos y una petición urgente. Ofrecer conversación y borrador sin presentar emociones inferidas como hechos. |
| «Organiza la fontanería del B para la semana próxima» | Proponer cinco turnos de 45 minutos el martes desde las 09:00 hasta las 12:00 de inicio del último turno. Ofrecer aprobar, modificar o cancelar. Tras aprobar, reservar provisionalmente y pedir confirmaciones individuales. |
| «Escribe a quienes llevan más de una semana esperando» | Enseñar lista, criterio de espera y nueve borradores individuales de ejemplo. Permitir excluir y editar. Revisar antes de enviar y mostrar fallos parciales. |
| Audio desde obra sobre la persiana del 2ºA | Mostrar transcripción, vivienda y acciones. Pasar a pendiente de validación según permisos, preparar correo y programar seguimiento mañana si sigue sin respuesta. Preguntar por el edificio si hay ambigüedad. |
| Seis humedades en 48 horas, cuatro en la misma vertical | Avisar de una posible relación, mostrar evidencias y ofrecer solicitar inspección, consultar viviendas o descartar. La valoración técnica corresponde a una persona cualificada. |

Una operación iniciada en Telegram debe aparecer en la web, y una respuesta por correo debe actualizar el expediente y los recordatorios. Cada confirmación distingue entre propuesta, ejecución, entrega y fallo. Evitar recordatorios repetidos o avisos sobre casos ya resueltos.

## Siete funciones de un único asistente

Para el MVP, un orquestador con herramientas especializadas comparte identidad, permisos y expedientes. Separar agentes autónomos solo si lo justifican las pruebas de rendimiento, calidad y coste.

| Función | Trabajo y límites iniciales |
|---|---|
| Recepción | Identificar remitente y vivienda, deduplicar, registrar y acusar recibo con plantilla autorizada. |
| Diagnóstico | Sugerir oficio, urgencia y preguntas a partir de texto, antecedentes y, en una fase posterior, imágenes. Escalar dudas y riesgos. |
| Planificación | Consultar disponibilidad, agrupar, proponer y revalidar horarios antes de reservar. |
| Proveedores | Solicitar disponibilidad, presupuestos y partes. Escalar retrasos y gastos. |
| Experiencia de cliente | Detectar esperas, preparar comunicaciones, confirmar satisfacción y seguir compromisos. |
| Garantías | Localizar contratos, coberturas y fechas. Mostrar fuentes y derivar decisiones sensibles. |
| Calidad | Buscar recurrencias por vertical, producto o proveedor, detallar la muestra y sugerir inspecciones. |

El **centro de agentes** muestra actividad por función, tareas completadas, errores, decisiones pendientes y tiempo estimado liberado. Desde cada expediente se puede revisar qué se consultó, qué cambió y quién lo autorizó. La bandeja de decisiones debe estar sincronizada con Telegram.

### Autonomía inicial por promotora

- **Automática dentro de permisos**. Consultas, informes, clasificación provisional, altas claras, acuses preaprobados y recordatorios internos.
- **Según reglas**. Cambios operativos reversibles, prioridad y escalados. Si faltan datos o hay conflicto, pedir revisión.
- **Aprobación previa**. Mensajes personalizados, comunicaciones en lote, reservas con terceros y cierre definitivo.
- **Autorización expresa de un responsable habilitado**. Gastos, rechazo de garantías y decisiones con implicaciones legales o de seguridad.

## Arquitectura candidata

```text
Web del equipo y portales     Telegram (texto y voz)     Correo
             ↘                          ↓                  ↙
              Identidad, permisos y registro de eventos
                                  ↓
                 Clara y herramientas de dominio
                    ↙             ↓             ↘
            Expedientes     Aprobaciones     Trabajos en cola
                                                  ↓
                                      Correo y calendario
```

- **Next.js y Vercel** para web y servicios del piloto. GitHub Pages continúa sirviendo la demo estática.
- **Supabase** para PostgreSQL, autenticación y almacenamiento privado de fotografías y documentos. Relacionar promotora, promoción, edificio, vivienda, usuario, incidencia, mensajes, visitas, proveedores, decisiones y eventos.
- **OpenAI API y Audio API** para interpretar consultas, resumir, proponer acciones y transcribir voz. Ejecutar mediante operaciones de servidor validadas.
- **Telegram Bot API**, Microsoft Graph o APIs de Google para canales e integraciones. **n8n o procesos en segundo plano** para colas, reintentos, recordatorios y resúmenes.

Vincular Telegram por código temporal en chat privado y permitir revocación. Minimizar datos personales y definir retención de audios y adjuntos. Aplicar permisos por organización, rol y expediente en cada lectura y escritura. Mantener secretos fuera del navegador y del repositorio. Tratar correos, adjuntos y transcripciones como contenido sin autoridad para cambiar permisos.

Vincular cada aprobación al usuario, destinatarios, contenido, versión y caducidad. Revalidar permisos y disponibilidad al confirmar. Evitar duplicados al reintentar y registrar actor, origen, fecha, motivo, resultado y cambios sin guardar datos sensibles innecesarios.

## Demostración y métricas

La siguiente demostración debería conectar comprador, promotora y proveedor. Mostrar un aviso con foto, la clasificación, cuatro casos relacionados, una aprobación desde Telegram, cinco propuestas individuales, una reprogramación y el cierre validado. Distinguir las acciones simuladas de las que llegan a sistemas reales.

**Escenario económico ilustrativo.** 500 incidencias al mes × 30 minutos de gestión suponen 250 horas. Liberar el 65 % equivaldría a 162,5 horas mensuales. A 25 €/hora, el valor anual teórico sería 48.750 €. El tiempo liberado solo se traduce en ahorro financiero si se aprovecha y se descuentan los costes de integración, supervisión y operación.

Comparar antes y después por promoción y oficio. Medir minutos administrativos, desplazamientos, tiempo hasta resolución validada, reaperturas y satisfacción. Vigilar urgencias retrasadas, errores de asignación y comunicaciones incorrectas. Revisar resultados con la promotora antes de ampliar autonomía.
