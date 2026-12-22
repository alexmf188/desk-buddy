# Desk Buddy

Un compañero de escritorio virtual que sigue el cursor, parpadea y cambia de expresión durante tus sesiones de concentración.

[Probar la demo](https://desk-buddy.alexmf188.chatgpt.site/)

![Ejemplo de Buddy con el modelo Brote, la insignia de corazón y el panel de evolución](preview.png)

## Evolución y logros · v2.0

Abre el botón de nivel sobre Buddy. Cada minuto de concentración de una sesión completada aporta **1 XP**. Se aprovecha el historial de la v1.3 que se conserve en el mismo navegador y dirección. Reiniciar antes de terminar, descansar o usar la prueba rápida no da puntos.

| Nivel | Modelo | XP acumulados |
|---|---|---:|
| 1 | Clásico | 0 |
| 2 | Brote | 25 |
| 3 | Felino | 100 |
| 4 | Real | 300 |

Buddy adopta el modelo más reciente al subir de nivel. Puedes elegir otro que hayas desbloqueado y volver a elegir el más reciente para recuperar la evolución automática.

Una sesión, 60 minutos acumulados, tres días consecutivos y 20 sesiones desbloquean cuatro insignias que puedes colocar en la carcasa. La racha sigue activa durante el día siguiente a la última sesión. Si se interrumpe, mantienes las insignias, el récord y el nivel.

## Instalar y usar sin conexión

Abre la [demo HTTPS](https://desk-buddy.alexmf188.chatgpt.site/) y busca **Aplicación** al final de **Configuración**. Pulsa **Instalar Desk Buddy** cuando el navegador lo ofrezca. En iPhone o iPad, abre la demo en Safari y elige **Compartir → Añadir a pantalla de inicio**.

Espera a que aparezca «Listo para usar sin conexión» antes de desconectarte. La aplicación guarda sus archivos en la caché del navegador. Las sesiones y tareas se guardan en localStorage, sin sincronización entre dispositivos. Borrar los datos del sitio elimina el progreso.

## Cómo probarlo

Pulsa **Prueba rápida** para ver un ciclo de diez segundos sin alterar el progreso. Para una sesión completa, ajusta la duración con − y + y pulsa **Iniciar concentración**.

## Pomodoro y personalización

- Cada sesión dura 25 minutos y da paso a un descanso automático de 5 minutos. Cada cuatro sesiones, el descanso dura 15 minutos. Los puntos bajo Buddy indican el progreso del ciclo.
- En **Configuración**, junto a **Sonido**, puedes cambiar las tres duraciones de 1 a 99 minutos y desactivar el inicio automático de los descansos. El siguiente bloque de concentración siempre empieza cuando tú decides.
- Activa el modo oscuro, elige el color de la carcasa y de los ojos y ponle nombre a tu compañero. Toca la pantalla, la antena o el botón naranja para descubrir sus reacciones.
- Los ajustes y el progreso se guardan en este navegador mediante localStorage. La cuenta atrás continúa al cerrar la pestaña, salvo si la dejas en pausa. Los avisos de sonido requieren que la página esté abierta y que el navegador permita reproducir audio.

## Tareas, estadísticas y notificaciones · v1.3

- **Tareas** permite añadir, seleccionar, completar, reabrir y eliminar tareas. La primera se selecciona automáticamente. Pulsa de nuevo la tarea seleccionada si prefieres trabajar sin asignar el tiempo. Al empezar una sesión se fija su tarea hasta que termines o reinicies.
- **Estadísticas** muestra el tiempo de concentración y las sesiones de hoy y de los últimos siete días. Cada bloque completo se suma al día local en el que termina. Los descansos, las pruebas rápidas y los bloques cancelados no suman minutos. El historial comienza con la v1.3 y se guarda en el navegador.
- En **Configuración → Notificaciones** puedes activar avisos del sistema para el final de una sesión o un descanso. Necesitas un navegador compatible, permiso para mostrar avisos y la página abierta. Usa la demo HTTPS para probarlos.

## Ejecución local

Descarga el repositorio y abre `index.html` para usar el temporizador sin instalar dependencias. Para probar la instalación y la caché local, sirve la carpeta en localhost, por ejemplo con `python -m http.server 8000 --bind 127.0.0.1`, y abre [localhost:8000](http://localhost:8000/). Al publicar cambios, actualiza la versión de la caché en `sw.js`.

## Implementación

- **HTML y SVG** definen los controles y las expresiones de la pantalla.
- **CSS** da volumen a la carcasa y adapta las animaciones a la preferencia de movimiento reducido.
- **JavaScript** calcula el tiempo restante a partir de la hora de finalización y genera los avisos con Web Audio.

La fuente Nunito se incluye con su [licencia SIL Open Font License](Nunito-LICENSE.txt).
