# Pulsa y Ataca

Concurso de fiesta para 2 a 40 jugadores. La tele es el plató y cada móvil es un pulsador. No hay presentador: el juego lanza las preguntas, corrige y puntúa solo.

## Publicarlo en GitHub

1. Crea un repositorio **público** (por ejemplo, `pulsa-y-ataca`).
2. Pulsa **Add file > Upload files**, arrastra todo el contenido de esta carpeta (incluidas `lib` y `fuentes`) y confirma con **Commit changes**.
3. Entra en **Settings > Pages**. En **Source** elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`, y guarda.
4. En un par de minutos estará en `https://soseki2023.github.io/pulsa-y-ataca/tele.html`.

## Jugar

1. Abre `tele.html` en un ordenador conectado a la tele, con Chrome o Edge. Pantalla completa con F11.
2. Elige número de jugadores, equipos o individual, rondas y duración. Pulsa **Abrir la sala**.
3. Cada jugador escanea el QR y pone su nombre.
4. Cuando están todos, empieza solo a los 15 segundos. También puedes pulsar **Empezar** antes.

Durante la partida: **espacio** pausa y **Escape** la termina. No recargues la página de la tele ni la dejes en segundo plano. Si un móvil se bloquea o se recarga, vuelve a entrar con sus puntos.

## Cambiar las preguntas

Edita `preguntas.csv` con Excel o desde la web de GitHub. Una pregunta por fila, separando con punto y coma:

`Categoria;Pregunta;Correcta;Falsa1;Falsa2;Falsa3`

Las respuestas se mezclan solas. En Excel, guarda como CSV.

## Ronda musical

En los ajustes, pulsa **Elegir canciones** y selecciona al menos 4 archivos de audio de tu ordenador. El nombre del archivo es la respuesta, así que ponles nombres como `Artista - Canción.mp3`. Las canciones no se suben a ningún sitio.

## Cómo se conectan los móviles

GitHub Pages solo sirve páginas, así que la tele y los móviles se hablan a través de un servidor MQTT público y gratuito (EMQX, HiveMQ o Mosquitto, el primero que responda). Los móviles pueden usar wifi o datos. Por ahí pasan los nombres y las respuestas sin cifrar, así que usad motes, no datos personales. Los servidores están en `red.js`.

## Licencias

MQTT.js y qrcode-generator, licencia MIT. Tipografías Bowlby One y Archivo, licencia SIL OFL.
