# Obra Clara · Análisis de mercado, UX y tendencias de diseño

13 de diciembre de 2026 · [Prototipo analizado](../index.html) · Versión `60240ba`

**Hipótesis de producto.** La mayor oportunidad para una promotora está en reducir el tiempo que dedica a coordinar compradores y proveedores. Obra Clara ya agrupa avisos por edificio y oficio. El siguiente paso sería ayudar al equipo a reconocer problemas relacionados, proponer visitas compatibles y gestionar las excepciones hasta que el comprador valide la reparación.

**Alcance.** Se revisaron el prototipo y documentación pública de productos y sistemas de diseño. Las restricciones de red impidieron comprobar varias webs comerciales. Quedan pendientes la comparación de precios, las capturas de las versiones actuales y las pruebas con usuarios. Las prioridades y las tendencias son propuestas para evaluar, sin mediciones de impacto ni un ranking de mercado.

## 1. Competencia y diferenciación

### Referencias sectoriales pendientes de verificación

| Producto | Ámbito | Qué comprobar en una demostración |
|---|---|---|
| [Clixifix](https://www.clixifix.com/) | Posventa residencial | Cómo gestiona desperfectos tras la entrega, garantías, propietarios, subcontratas y seguimiento de reparaciones |
| [PlanRadar](https://www.planradar.com/es/) | Construcción y defectos | Cómo sitúa avisos en planos y conserva fotos e historial de actuaciones |
| [Fieldwire](https://www.fieldwire.com/es/) | Coordinación en obra | Cómo asigna tareas y permite que un técnico informe desde el móvil |
| [Dalux](https://www.dalux.com/) | Edificios y modelos BIM | Cómo se navega entre edificio, planta y elementos del modelo |
| [Fixflo](https://www.fixflo.com/) | Mantenimiento inmobiliario | Cómo guía al residente para describir un problema y aportar evidencias |

Priorizaría Clixifix por la proximidad de su público y PlanRadar por la localización visual. En cada demostración convendría plantear el mismo supuesto de cinco viviendas, pedir un cambio de hora y comprobar si se conserva el historial individual.

### Capacidades documentadas en productos relacionados

| Producto y fuente | Capacidades documentadas | Aplicación a Obra Clara |
|---|---|---|
| [Condo](https://github.com/open-condo-software/condo) | Inmuebles, contactos de residentes, solicitudes, pagos y servicios | Vincular cada aviso a una vivienda y conservar su historial aunque cambie el interlocutor |
| [Odoo Helpdesk y Field Service](https://github.com/odoo/documentation/blob/19.0/content/applications/services/helpdesk/advanced/after_sales.rst) | Conversión de solicitudes en trabajos de campo, partes de intervención y firma del cliente | Conectar el aviso con la ejecución y las evidencias del trabajo |
| [Odoo · itinerarios](https://github.com/odoo/documentation/blob/19.0/content/applications/services/field_service/planning_itinerary.rst) | Mapa de tareas e itinerario por orden de fecha prevista | Planificar desplazamientos entre promociones |
| [Frappe Helpdesk](https://github.com/frappe/helpdesk) | Portales de agentes y clientes, plazos de servicio (SLA) y asignación por prioridad, tipo o carga | Priorizar respuestas y repartir el trabajo |
| [Plane](https://github.com/makeplane/plane) | Filtros y vistas guardadas que se pueden compartir | Dar a cada equipo una lista de trabajo adaptada |

### Punto de partida y oportunidad

| Capacidad | Situación en la demo | Evolución propuesta |
|---|---|---|
| Registro y seguimiento | Formulario del comprador y alta interna | Entrada multicanal y seguimiento por vivienda |
| Agrupación y visitas | Edificio, oficio y horarios consecutivos | Sugerir causas comunes y contrastar disponibilidad real |
| Clasificación y resumen | Reglas locales | Asistencia con texto e imágenes, revisable por el equipo |
| Comunicación | Correo y WhatsApp simulados | Integraciones reales con historial de entregas |
| Proveedores | Directorio editable | Portal, agenda, materiales y partes de trabajo |
| Garantías | Pendiente | Coberturas, fechas y alertas de vencimiento |
| Localización | Edificio y vivienda | Plano interactivo por planta y estancia |
| Analítica | Histórico de ejemplo | Detección de recurrencias y evaluación de costes |

La [demo](../README.md) guarda datos en el navegador. Hacen falta persistencia compartida, autenticación y permisos antes de trabajar con datos reales.

**Ejemplo de una futura recomendación**

> En una semana han llegado cinco avisos de humedad en el edificio B. Cuatro viviendas comparten la misma vertical. Conviene revisar si hay una causa común. Aguaclara y los cinco compradores tienen disponibilidad el miércoles por la mañana.
>
> **Revisar propuesta** · **Consultar incidencias**

El equipo podría retirar casos del grupo, ajustar horarios y aprobar mensajes individuales. Un cambio de hora afectaría únicamente a las citas incompatibles. Compartir vertical es un indicio que debe revisar un técnico. La demo actual agrupa por edificio y oficio, sin conocer bajantes ni disponibilidad real. Queda por medir el ahorro y comprobar si los competidores ya resuelven este caso.

## 2. Patrones de diseño y experiencia de usuario

### Inicio orientado a decisiones

El equipo debería identificar de un vistazo qué necesita atención, qué puede resolver en bloque y qué está haciendo el sistema. Dar prioridad a los avisos urgentes y a los plazos, aunque afecten a una única vivienda. Ejemplo ilustrativo con cifras ficticias:

```text
Obra Clara                              Las Encinas ▾    María
Buenos días, María
28 abiertas     5 urgentes     12 citas     86 % resueltas

Recomendación
5 avisos de fontanería del edificio B admiten una visita conjunta.
                                            Revisar propuesta →

Necesitan tu atención                   Agenda de hoy
3 compradores sin respuesta             09:00  Fontanería
2 proveedores pendientes                10:30  Carpintería
1 garantía próxima a vencer             12:00  Electricidad

Actividad reciente
```

### Bandeja de entrada unificada

Mantener tres zonas en escritorio y abrir el detalle a pantalla completa en móvil. Al volver al listado, conservar filtros, selección y posición de desplazamiento.

```text
Vistas             Incidencias              Detalle de #1076
Sin asignar        #1076 Humedad · B 3A     Comprador y vivienda
Urgentes           #1075 Persiana · A 2C    Conversación y fotos
Pendientes         #1074 Grieta · C 1B      Historial y responsable
En curso                                    Próxima acción
Resueltas                                   [Proponer visita]
```

- **Acciones en lote.** Mostrar el número de casos seleccionados y permitir asignar proveedor, proponer citas, enviar mensajes, cambiar prioridad, solicitar documentación y exportar partes. Revisar los destinatarios antes del envío. Véase [Carbon de IBM sobre tablas y acciones en lote](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/components/data-table/usage.mdx).
- **Vistas guardadas.** Incluir mis incidencias, más de siete días sin respuesta, pendientes de proveedor, compradores insatisfechos, visitas de esta semana, fontanería y garantías próximas a vencer. Permitir compartir filtros siguiendo el patrón de [Plane](https://github.com/makeplane/plane).

### Separar incidencia y visita

La demo resume el estado en «Sin cita», «Por confirmar», «Confirmada» y «Resuelta». Una visita realizada puede dejar pendiente una pieza o una segunda intervención. Conviene conservar dos ciclos independientes.

| Entidad | Estados propuestos |
|---|---|
| Incidencia | Nueva, en revisión, asignada, en reparación, pendiente de validación, resuelta, reabierta |
| Visita | Sin programar, propuesta enviada, pendiente de confirmación, confirmada, realizada, cancelada, reprogramada |

Ejemplo: el proveedor inspecciona una persiana y pide un recambio. La visita queda realizada y la incidencia sigue en reparación. La segunda visita tendrá su propio horario e historial.

### Experiencias por perfil

| Perfil | Dispositivo prioritario | Tareas |
|---|---|---|
| Equipo de posventa | Escritorio | Clasificar, planificar, automatizar, supervisar proveedores, costes y plazos |
| Comprador | Móvil | Informar, aportar fotos, elegir horarios, consultar avances y validar la reparación |
| Proveedor | Móvil | Organizar trabajos, solicitar materiales, subir evidencias y completar partes |

Para el comprador, dividir el alta en cinco pasos breves.

1. ¿Dónde tienes el problema?
2. ¿Qué ha ocurrido?
3. Añade una foto o un vídeo si lo deseas.
4. ¿Cuándo podemos acudir?
5. Revisa los datos, corrige lo necesario y confirma.

Tras el envío, mostrar la referencia y el próximo paso. Las guías de GOV.UK explican cómo [centrar cada pantalla en una pregunta](https://github.com/alphagov/govuk-design-system/blob/main/src/patterns/question-pages/index.md) y [facilitar la revisión antes del envío](https://github.com/alphagov/govuk-design-system/blob/main/src/patterns/check-answers/index.md).

### Referentes de interacción para explorar

- [Linear](https://linear.app/) para gestionar tareas con agilidad y [Attio](https://attio.com/) para relacionar entidades y personalizar vistas.
- [Intercom](https://www.intercom.com/) para la bandeja y las conversaciones, [Stripe](https://stripe.com/) para la jerarquía de información y [Notion](https://www.notion.com/) para la organización flexible.
- [Notion Calendar](https://www.notion.com/product/calendar) para la agenda y [Airbnb](https://www.airbnb.es/) para la selección de fechas desde el móvil.

Estos referentes son propuestas de estudio. Queda pendiente auditar sus interfaces actuales.

## 3. Tendencias de diseño aplicadas a Obra Clara

### IA integrada y automatización supervisada

Ofrecer ayuda donde se toma cada decisión. Mantener el chat como opción complementaria.

| Momento | Ayuda propuesta |
|---|---|
| Alta | Sugerir oficio y prioridad |
| Conversación extensa | Resumir hechos y compromisos |
| Comprador molesto | Preparar una respuesta para revisión |
| Avisos similares | Mostrar coincidencias y posibles relaciones |
| Agenda | Proponer horarios y señalar conflictos |
| Cierre | Generar un borrador del parte |
| Dirección | Destacar riesgos y desviaciones |

Identificar las sugerencias generadas y explicar qué datos las sustentan, siguiendo el [patrón de identificación de IA de IBM](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/components/ai-label/usage.mdx). Mostrar comprobaciones pendientes y permitir editar antes de actuar.

> **Propuesta de automatización** · Cinco visitas con Aguaclara
>
> Disponibilidad del proveedor comprobada. Horarios compatibles. Cinco mensajes individuales preparados para revisión.
>
> **Editar** · **Aprobar y enviar**

### Alta densidad de información e identidad cálida

Conservar la navegación oscura, los fondos cálidos y el naranja de Obra Clara. Usar bordes finos, sombras discretas, iconos coherentes, información secundaria desplegable y paneles laterales. Probar Inter, Geist o Manrope y la iconografía de Lucide.

| Color | Valor propuesto | Uso |
|---|---|---|
| Naranja | `#F4511E` | Marca y acciones principales |
| Grafito | `#191918` | Texto y navegación |
| Blanco cálido | `#FAFAF8` | Fondo general |
| Blanco | `#FFFFFF` | Superficies |
| Verde | `#16835D` | Resolución y confirmación |
| Ámbar | `#B86B00` | Pendientes |
| Rojo | `#D93535` | Urgencias |
| Azul | `#3767D6` | Información y planificación |

Validar los contrastes antes de implementar. Acompañar el color de texto e iconos. Véanse las guías de Carbon sobre [indicadores de estado](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/patterns/status-indicator-pattern/index.mdx) y [uso del color](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/elements/color/usage.mdx).

### Visualización espacial

Permitir navegar desde **promoción → edificio → planta → vivienda → estancia → incidencia**. Una matriz sencilla serviría para probar la utilidad antes de invertir en planos completos.

```text
Edificio B       A         B         C         D
Planta 5         Libre     Libre     Abierta   Libre
Planta 4         Libre     Urgente   Abierta   Libre
Planta 3         Libre     Urgente   Libre     Libre
Planta 2         Libre     Urgente   Libre     Libre
Planta 1         Libre     Urgente   Libre     Libre
```

«Libre» indica ausencia de avisos abiertos. La concentración en la columna B invita a revisar las instalaciones compartidas. Una futura integración BIM podría apoyarse en [BCF de buildingSMART](https://github.com/buildingSMART/BCF-API), que contempla incidencias relacionadas, vistas espaciales y capturas.

## 4. Evolución propuesta

### Navegación

| Sección | Destinos |
|---|---|
| Operaciones | Inicio, bandeja de entrada, incidencias, agenda y automatizaciones |
| Inmobiliario | Promociones, viviendas, compradores y proveedores |
| Inteligencia | Informes, calidad y garantías |
| Configuración | Preferencias, usuarios, permisos e integraciones |

### Prioridades de producto

| Prioridad | Funcionalidades | Impacto esperado |
|---|---|---|
| P0 | Base de datos, autenticación y permisos | Imprescindible para datos reales |
| P0 | Bandeja unificada, detalle de incidencia, planificación conjunta y portal móvil del comprador | Muy alto |
| P1 | Portal de proveedores, WhatsApp y correo | Muy alto |
| P1 | Mapa de edificios, automatizaciones configurables, garantías y plazos de servicio | Alto |
| P2 | Clasificación por fotografías y analítica predictiva | Alto, sujeto a la calidad de los datos |
| P2 | Integración BIM | Depende de las necesidades de cada promotora |

## 5. Posicionamiento y validación

> **Obra Clara** · La plataforma de posventa inmobiliaria que coordina compradores, proveedores y reparaciones desde un único lugar.

Combinar la agilidad de gestión de tareas de Linear, la organización de conversaciones de Intercom y la especialización inmobiliaria que interesa estudiar en PlanRadar y Clixifix. La apuesta principal es la coordinación de reparaciones conjuntas con seguimiento individual.

Para ponerla a prueba, comparar el proceso habitual de una promotora con el flujo propuesto en grupos similares de incidencias. Registrar cinco indicadores antes y después.

1. Tiempo desde el alta hasta la resolución validada.
2. Minutos administrativos por incidencia.
3. Desplazamientos del proveedor por reparación completada.
4. Porcentaje de incidencias reabiertas en el mismo periodo de seguimiento.
5. Satisfacción del comprador tras el cierre.

El piloto debería comprobar si agrupar visitas reduce el trabajo administrativo y los desplazamientos sin retrasar urgencias ni aumentar las reaperturas.
