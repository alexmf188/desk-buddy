# Desk Buddy

Un compañero de escritorio virtual que sigue el cursor, parpadea y cambia de expresión durante tus sesiones de concentración.

[Probar la demo](https://desk-buddy.alexmf188.chatgpt.site/)

![Desk Buddy con el temporizador listo para una sesión de 25 minutos](preview.png)

## Cómo probarlo

Pulsa **Prueba rápida** para ver las tres expresiones en diez segundos. Para una sesión completa, ajusta la duración con los botones − y + y pulsa **Iniciar concentración**. El temporizador empieza en 25 minutos y admite sesiones de 1 a 99 minutos.

Puedes pausar, continuar o reiniciar la sesión. Activa **Sonido** para escuchar los avisos o pulsa el botón naranja del dispositivo para saludar a Buddy.

## Ejecución local

Descarga el repositorio y abre `index.html` en un navegador moderno. La demo funciona sin instalar dependencias, sin conexión a internet y sin una placa física.

## Implementación

- **HTML y SVG** definen los controles y las expresiones de la pantalla.
- **CSS** da volumen a la carcasa y adapta las animaciones a la preferencia de movimiento reducido.
- **JavaScript** calcula el tiempo restante a partir de la hora de finalización y genera los avisos con Web Audio.

La fuente Nunito se incluye con su [licencia SIL Open Font License](Nunito-LICENSE.txt).
