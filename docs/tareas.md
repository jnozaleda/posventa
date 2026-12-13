# Plan de entregas de Obra Clara

[Propuesta de producto](clara.md) · [Estado actualizado en GitHub Issues](https://github.com/jnozaleda/posventa/issues)

P0 corresponde al piloto, P1 amplía la operación y P2 explora la viabilidad de nuevas capacidades. Los enlaces indican las dependencias iniciales.

### [#1 [P0] Validar correo y calendario con la promotora piloto](https://github.com/jnozaleda/posventa/issues/1)

Sin dependencias.

- Documentar si utiliza Microsoft 365 o Google Workspace, buzones compartidos y permisos disponibles.
- Elegir un único conector inicial y definir una prueba con cuentas ficticias.

### [#2 [P0] Separar los datos de promotoras, compradores y proveedores](https://github.com/jnozaleda/posventa/issues/2)

Sin dependencias.

- Modelar promociones, viviendas, usuarios, expedientes, adjuntos y citas en almacenamiento compartido.
- Probar con dos promotoras que cada comprador ve solo su vivienda y cada técnico solo trabajos asignados.

### [#3 [P0] Separar el ciclo de una incidencia de sus visitas](https://github.com/jnozaleda/posventa/issues/3)

Depende de #2.

- Registrar estados, responsables e historial con fecha, origen y motivo.
- Completar una visita pendiente de recambio, reprogramar otra y reabrir el caso sin perder el historial.

### [#4 [P0] Crear el portal móvil del comprador y el acceso por QR](https://github.com/jnozaleda/posventa/issues/4)

Depende de #2, #3.

- Permitir alta guiada con estancia, descripción, fotos opcionales, revisión, referencia y acceso autenticado.
- Consultar avances, responder, elegir horario y validar o rechazar la reparación desde el móvil.

### [#5 [P0] Unificar bandeja de posventa y detalle de incidencias](https://github.com/jnozaleda/posventa/issues/5)

Depende de #3.

- Reunir conversación, fotos, responsable, plazos y próxima acción con filtros guardados.
- Seleccionar varios casos y revisar destinatarios antes de actuar sin perder filtros ni posición.

### [#6 [P0] Conectar el correo entrante y conservar los hilos](https://github.com/jnozaleda/posventa/issues/6)

Depende de #1, #3.

- Procesar mensajes y adjuntos, vincular vivienda y distinguir alta de respuesta con revisión si hay dudas.
- Reprocesar un mensaje sin duplicar la incidencia y conservar el hilo al pedir información.

### [#7 [P0] Definir permisos, aprobaciones y auditoría de Clara](https://github.com/jnozaleda/posventa/issues/7)

Depende de #2, #3.

- Autorizar en servidor cada acción, registrar actor, cambios, motivo y resultado y rechazar aprobaciones caducadas.
- Probar que adjuntos y mensajes entrantes no ordenan acciones y que un doble clic no duplica efectos.

### [#8 [P0] Implementar Clara en la web con consultas y clasificación asistida](https://github.com/jnozaleda/posventa/issues/8)

Depende de #5, #7.

- Responder sobre estados, retrasos y prioridades con referencias a casos autorizados y fecha de corte.
- Sugerir oficio, urgencia y preguntas pendientes, derivando los casos ambiguos o de riesgo al equipo.

### [#9 [P0] Vincular Telegram y consultar el estado de las promociones](https://github.com/jnozaleda/posventa/issues/9)

Depende de #8.

- Vincular por código temporal un chat privado a un usuario verificado y permitir revocar el acceso.
- Consultar agenda, incidencias y esperas con los mismos permisos que en la web y bloquear chats ajenos.

### [#10 [P0] Preparar y enviar correos individuales y en lote con aprobación](https://github.com/jnozaleda/posventa/issues/10)

Depende de #6, #7.

- Generar borradores personalizados para casos sin respuesta en siete días y permitir editar y excluir destinatarios.
- Enviar por separado tras aprobar, registrar entregas y reintentar solo fallos sin exponer direcciones.

### [#11 [P0] Coordinar visitas conjuntas con el calendario de la promotora](https://github.com/jnozaleda/posventa/issues/11)

Depende de #1, #3, #7.

- Agrupar por edificio y oficio, consultar disponibilidad y presentar cinco turnos con duración editable y zona horaria.
- Revalidar conflictos al aprobar y sincronizar alta, confirmación, cambio y cancelación sin duplicar eventos.

### [#12 [P0] Ejecutar acciones desde Telegram con confirmación](https://github.com/jnozaleda/posventa/issues/12)

Depende de #9, #10, #11.

- Permitir proponer citas, escribir a compradores, cambiar estados y crear recordatorios por conversación.
- Mostrar alcance y botones para aprobar, modificar o cancelar, revalidar permisos y reflejar resultados en la web.

### [#13 [P0] Interpretar notas de voz y crear recordatorios](https://github.com/jnozaleda/posventa/issues/13)

Depende de #12.

- Transcribir una nota sobre una reparación y mostrar vivienda, estado, borrador y fecha interpretados.
- Pedir aclaración si hay varias viviendas posibles y recordar mañana solo si el comprador sigue sin contestar.

### [#14 [P0] Mostrar la actividad de Clara y la bandeja de decisiones](https://github.com/jnozaleda/posventa/issues/14)

Depende de #7, #8.

- Mostrar trabajos por función, evidencias, decisiones pendientes y errores con acceso al expediente.
- Configurar autonomía por promotora y verificar que una decisión resuelta desaparece también en Telegram.

### [#15 [P0] Enviar resumen diario y alertas proactivas por Telegram](https://github.com/jnozaleda/posventa/issues/15)

Depende de #9, #14.

- Configurar hora local, promociones y pausa del resumen con nuevas, urgentes, visitas, resueltas y bloqueos.
- Probar alertas por plazos, proveedores y concentración de humedades con deduplicación y acceso al detalle.

### [#16 [P0] Validar el recorrido completo y medir el piloto](https://github.com/jnozaleda/posventa/issues/16)

Depende de #4, #12, #13, #14, #15.

- Probar con datos ficticios desde la recepción hasta la validación del comprador incluyendo cancelación y reintento.
- Comparar minutos administrativos, desplazamientos, resolución, reaperturas y satisfacción frente a la línea base.

### [#17 [P1] Habilitar el portal móvil de proveedores](https://github.com/jnozaleda/posventa/issues/17)

Depende de #3, #11.

- Consultar trabajos asignados, indicar disponibilidad, solicitar materiales y presentar presupuesto.
- Subir fotos y parte firmado sin cerrar automáticamente la incidencia ni compartir datos de otras viviendas.

### [#18 [P1] Relacionar el mapa de defectos con el control de calidad](https://github.com/jnozaleda/posventa/issues/18)

Depende de #3, #8.

- Filtrar por promoción, edificio, planta, vivienda y estancia y detectar recurrencias por vertical, proveedor o material.
- Mostrar evidencia y tamaño de muestra, solicitar revisión técnica y distinguir coincidencia de diagnóstico.

### [#19 [P1] Gestionar garantías, presupuestos y plazos de servicio](https://github.com/jnozaleda/posventa/issues/19)

Depende de #7, #14.

- Consultar coberturas, documentos y fechas, avisar de vencimientos y escalar incumplimientos.
- Exigir autorización expresa para aprobar gasto o rechazar cobertura y conservar el motivo.

### [#20 [P1] Simular WhatsApp y validar su integración con el expediente](https://github.com/jnozaleda/posventa/issues/20)

Depende de #4, #6, #7.

- Probar texto, foto y audio de una humedad, preguntar si hay fuga activa y ofrecer fechas.
- Validar consentimiento, identidad y requisitos de WhatsApp Business antes de activar envíos reales.

### [#21 [P1] Ampliar el calendario y correo al segundo ecosistema](https://github.com/jnozaleda/posventa/issues/21)

Depende de #1, #6, #11.

- Implementar el proveedor pendiente entre Microsoft y Google con permisos mínimos.
- Repetir pruebas de hilos, revocación, citas y zonas horarias en ambos conectores.

### [#22 [P1] Medir el ahorro y la calidad en un panel de dirección](https://github.com/jnozaleda/posventa/issues/22)

Depende de #16, #18.

- Mostrar evolución por promoción, oficio, proveedor y periodo con desglose de las métricas.
- Separar tiempo estimado de ahorro observado e indicar supuestos, tamaño de muestra y costes.

### [#23 [P2] Evaluar clasificación visual y detección predictiva de defectos](https://github.com/jnozaleda/posventa/issues/23)

Depende de #18.

- Comparar reglas y modelos con imágenes autorizadas y casos etiquetados.
- Medir falsos positivos y derivar evaluaciones inciertas al técnico.

### [#24 [P2] Evaluar llamadas de voz e interoperabilidad BIM](https://github.com/jnozaleda/posventa/issues/24)

Depende de #16.

- Estimar demanda, coste y requisitos de privacidad para llamadas asistidas.
- Probar el vínculo de un caso con una vista BCF y decidir por separado la viabilidad de cada integración.
