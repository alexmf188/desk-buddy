# Desk Buddy

Un compañero de escritorio virtual que sigue el cursor, parpadea y cambia de expresión durante tus sesiones de concentración.

[Probar la demo](https://desk-buddy.alexmf188.chatgpt.site/)

![Desk Buddy con el temporizador listo para una sesión de 25 minutos](preview.png)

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

Descarga el repositorio y abre `index.html` en un navegador moderno. La demo funciona sin instalar dependencias, sin conexión a internet y sin una placa física.

## Implementación

- **HTML y SVG** definen los controles y las expresiones de la pantalla.
- **CSS** da volumen a la carcasa y adapta las animaciones a la preferencia de movimiento reducido.
- **JavaScript** calcula el tiempo restante a partir de la hora de finalización y genera los avisos con Web Audio.

La fuente Nunito se incluye con su [licencia SIL Open Font License](Nunito-LICENSE.txt).
