# Obra Clara · Posventa inmobiliaria

Prototipo en español para gestionar incidencias de compradores, agrupar reparaciones por edificio y oficio y coordinar visitas con proveedores. Incluye la vista del equipo de posventa y un formulario para compradores.

## Instalación y arranque

Necesitas acceso al repositorio privado, Git y un navegador moderno. La aplicación está en `index.html` y no requiere instalar paquetes ni configurar claves.

1. Clona el repositorio y entra en el directorio.

   ```sh
   git clone https://github.com/jnozaleda/posventa.git
   cd posventa
   ```

2. Abre `index.html` directamente en el navegador. Para probar con un origen estable y almacenamiento local, puedes servirlo con Python 3 desde el directorio del proyecto.

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

3. Si has iniciado el servidor, abre [Obra Clara](http://127.0.0.1:8000/). Pulsa Ctrl+C en la terminal para detenerlo.

También puedes descargar el ZIP de la rama `main` desde GitHub, descomprimirlo y abrir `index.html`.

## Recorrido de prueba

La demo comienza el 13 de diciembre de 2026 con 28 incidencias abiertas en Las Encinas.

- En **Resumen**, abre el grupo de fontanería del edificio B y propone una visita conjunta para las cinco viviendas.
- En **Agenda**, abre una visita pendiente. En el hilo del panel derecho, confirma la hora o elige otra y comprueba el cambio de estado.
- En **Incidencias**, filtra por edificio, estado u oficio. Abre una ficha para consultar el resumen, adjuntar fotos de prueba, responder y cerrar el caso.
- En **Vista comprador**, registra un aviso y vuelve a posventa para localizarlo por su referencia.
- En **Proveedores**, edita los contactos. Desde el perfil o **Preferencias**, prueba las conexiones simuladas.

## Datos y límites

El histórico usa datos de ejemplo. El asistente, los resúmenes y la clasificación usan reglas locales. Los correos, WhatsApp, las conexiones de cuenta, las reservas y los recordatorios son simulados. No hay servidor de datos, autenticación ni separación real de permisos entre vistas.

Usa solo datos e imágenes de prueba. Los cambios y las fotos se guardan en `localStorage` bajo la clave `obraDemo4`, según los límites del navegador. Cambiar de navegador, dirección o puerto puede mostrar otra copia de la demo. Los datos no se sincronizan con GitHub.

Para borrar los cambios locales de la demo, entra en **Preferencias → Restablecer datos de ejemplo** y confirma. No introduzcas credenciales ni datos reales de compradores.

## Simulación local de WhatsApp

El webhook de pruebas se ejecuta por separado con Node.js 24 y SQLite. El [recorrido de simulación](simulacion/whatsapp/README.md) incluye cómo probar el registro, el hilo y el escalado con datos ficticios.

## Producto y planificación

- [Clara, el asistente de posventa por Telegram, correo y web](docs/clara.md)
- [Análisis de mercado, UX y diseño](docs/analisis-mercado-ux.md)
- [Tareas, dependencias y criterios de aceptación](docs/tareas.md) · [GitHub Issues](https://github.com/jnozaleda/posventa/issues)
- [Prototipo móvil 2.0](https://jnozaleda.github.io/posventa/prototipo/)
