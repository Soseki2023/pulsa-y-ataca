# Pulsa y Ataca

Concurso de fiesta para 1 a 40 jugadores, con tele o sin ella. Cada móvil es un pulsador. No hay presentador: el juego lanza las preguntas, corrige y puntúa solo.

## Publicarlo en GitHub

1. Crea un repositorio **público** (por ejemplo, `pulsa-y-ataca`).
2. Pulsa **Add file > Upload files**, arrastra todo el contenido de esta carpeta (incluidas `lib` y `fuentes`) y confirma con **Commit changes**.
3. Entra en **Settings > Pages**. En **Source** elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`, y guarda.
4. En un par de minutos estará en `https://soseki2023.github.io/pulsa-y-ataca/tele.html`.

## Jugar sin tele

1. En un móvil, abre `https://soseki2023.github.io/pulsa-y-ataca/`, escribe tu nombre y pulsa **Crear partida en este móvil**.
2. Elige jugadores y rondas. Con 1 jugador empieza al momento. Con más, comparte el enlace o el QR.
3. Todo se ve en los móviles. El sonido y la voz salen por el que ha creado la partida.

Ese móvil lleva el juego: si cambia de aplicación o se bloquea, la partida se pausa, y si recarga la página, se pierde. Solo él tiene los botones **Pausa** y **Terminar**.

En solitario salen todas las pruebas; en Ataque, Dibujo y La mayoría se juega con el presentador. La Patata es contrarreloj y se guarda tu récord.

## El enlace no cambia

El enlace del juego es siempre `https://soseki2023.github.io/pulsa-y-ataca/`, y la página se pone al día sola. Cada tele o móvil que crea partidas usa siempre la misma sala, así que su QR y su código también son fijos: se pueden imprimir.

## Jugar con tele

1. Abre `tele.html` en un ordenador conectado a la tele, con Chrome o Edge. Pantalla completa con F11.
2. Elige número de jugadores, equipos o individual, rondas y duración. Pulsa **Abrir la sala**.
3. Cada jugador escanea el QR y pone su nombre.
4. Cuando están todos, empieza solo a los 15 segundos. También puedes pulsar **Empezar** antes.

Durante la partida, pincha o toca la pantalla y salen arriba unos segundos los botones **Pausa**, **Saltar** (las explicaciones) u **Otra prueba**, **Terminar** y **Pantalla completa**; saltar una prueba y terminar piden un segundo toque. Con teclado, **espacio** pausa y **Escape** termina. No recargues la página de la tele ni la dejes en segundo plano. Si un móvil se bloquea o se recarga, vuelve a entrar con sus puntos.

## Vídeos y canciones

Todos salen de un almacén propio en Cloudflare; el juego no usa carpetas, archivos sueltos, copias en el navegador ni Google Drive. En los ajustes, **Canciones** y **Vídeos** enseñan lo que hay (y los vídeos que faltan, con su código) y **Server** enseña lo que ocupan y deja cambiar de almacén.

### Vídeos y canciones en Cloudflare

Los vídeos con preguntas propias están en `videosnuevos.js`: 163, para Canalla, Peques y los temas del modo Normal. Cada pregunta solo sale si su vídeo está en el almacén. En Normal y en Peques, la mitad de las preguntas de cada tanda de «Todos a una» y «Ataque» llevan vídeo; en Canalla, casi todas.

De cada vídeo se coge hacia el 12 % de lo que dura. Si lo bueno está en otro sitio, al subirlo se puede decir en qué segundo empieza, o dejarlo fijo en `MOMENTOS` (`videospi.js`). Para cambiar uno ya subido: elegir el archivo y marcar «Sustituir los que ya están».

`subir.html` recorta los vídeos y las canciones en el navegador (unos 30 segundos de cada uno) y los sube a un almacén R2 de Cloudflare, a través de un Worker (`nube/worker.js`). La página explica cómo prepararlo. La contraseña de subida es el secreto `CLAVE` del Worker y no está en el repositorio. Para jugar no hace falta contraseña: quien tenga la dirección del Worker y use el juego puede leer los archivos, y la dirección está en `nube.js` (`FIJA`): cualquiera que cree una partida usa esos vídeos y canciones. Para dejar de compartirlos, vacía `FIJA`, o borra el Worker en Cloudflare. Para usar otro almacén en un aparato, vale el enlace `#nube=…` que da la página, o en **Server**, dentro de los ajustes. El Worker solo atiende a `https://soseki2023.github.io` y no deja pasar de 9,5 GB.

Para conectar una tele o la Raspberry sin escribir la dirección: en ella, **Conectar con Server**, y se escanea el código con un móvil ya conectado (`#pasar=…`, vale una sola vez y con la ventana abierta).

## Raspberry Pi como tele

Vale cualquier Raspberry Pi 4 o 5 con Raspberry Pi OS de 64 bits, con escritorio o Lite, aunque ya tenga Pi-hole. Con la red puesta, en una terminal o por SSH:

    curl -fsSL https://soseki2023.github.io/pulsa-y-ataca/pi.sh | bash

Al reiniciar entra sola en el juego a pantalla completa, sin cursor y sin apagar la pantalla. Usa `tele.html?kiosko`, que empieza con los efectos bajos. En la versión Lite no instala un escritorio: abre solo el juego como servicio (`sudo systemctl start pulsa-y-ataca` y `stop`) y no hace falta reiniciar. Si hay Pi-hole, no ofrece apagar. El botón **Menú y wifi** de los ajustes deja cambiar de wifi, volver al juego, apagar o ir al escritorio. Los vídeos y la música salen de Cloudflare, como en los demás aparatos. Para quitarlo: el mismo comando terminado en `| bash -s quitar`.

## Puntos

En todas las rondas de preguntas puntúan todos los que aciertan, según el orden: 200 el primero, y baja puesto a puesto hasta 50. En el pulsador responde solo el primero que pulsa, y bloquea a los demás. Acertar da 200 puntos; fallar resta 50 y abre un rebote para el resto, por 150 y luego por 100. Por equipos, si falla uno, su equipo no entra en el rebote. En los retos, de 300 a 50 según el puesto. Por equipos se suma la media de sus jugadores.

**La mayoría:** preguntas de opinión. Solo puntúan los que eligen la respuesta más votada, según el orden. Si hay empate, valen todas las empatadas.

**Parejas:** cada uno encuentra las parejas en su propio tablero. Puntúa de 300 a 50 según el puesto: primero quien encuentra más y, a igualdad, quien tarda menos.

**Dibujo:** una persona elige una de tres palabras y la dibuja. Dibujan todos por turnos, y cada turno dura entre 60 segundos (hasta 4 jugadores) y 25 (con muchos). Los demás escriben qué es; no importan las tildes ni una letra mal. Puntúan todos los que aciertan, según el orden, y quien dibuja gana hasta 200 según cuántos lo adivinen. A mitad de tiempo sale la primera letra. Hacen falta 2 jugadores.

**Patata caliente:** un globo se va hinchando hasta explotar. Quien lo tiene debe acertar una pregunta rápida para pasarlo. Cada pase suma 50, y si te explota pierdes 150. Fallar te bloquea 1,5 segundos y sale otra pregunta. Hay un globo por cada 7 jugadores, más o menos, y duran más cuanta más gente juega: unos 14 segundos con 2 jugadores, 24 con 10 y 46 con 28.

## Simón

En todos los modos. Se encienden cuatro colores en un orden, cada uno con su sonido, y cada jugador lo repite en su móvil. La serie crece en un color cada vez (hasta 7, 9 u 11 según la duración) y quien falla queda fuera. Puntúa de 300 a 50 según el puesto. Los botones son solo colores. En Canalla suenan cuatro gemidos cómicos (`sonidos/gemido0-3.mp3`, hechos con `voz/gemidos.py` fuera del repositorio) y el presentador no dice cuáles. Está en `simon.js`.

## Kamasutra

Solo en el modo canalla. 47 preguntas de la categoría «Kamasutra» en `preguntas/canalla.csv`. Cada postura sale como un jeroglífico cómico con su nombre dibujado al pie de la letra; las escenas están en `kamasutra.js`.

## El guion del presentador

Las frases están en `reglas.js` (normal), `modos.js` (Peques y Canalla) y `guion.js`, que se suma a las otras dos. La bienvenida se monta en cada partida con piezas sueltas: saludo, tema, broma, cómo se juega, ruleta, aviso y arranque. No se repite ninguna hasta que salen todas las de su grupo. Al acabar, se despide.

## Chat

Con dos o más jugadores, cada móvil tiene un botón de chat junto a su nombre: frases rápidas por modo, caritas y texto libre, para todos o para alguien concreto (a quien le vibra el móvil). Los mensajes salen en los demás móviles y en la tele. Lo escrito durante una pregunta, un dibujo o «Al pie de la letra» sale al acabar, para que nadie chive; las frases rápidas, al momento. El chat se cierra cuando toca responder y conserva lo que se estaba escribiendo. En Peques no deja decir palabrotas. Se quita en «Rondas». Está en `chat.js`.

## Al pie de la letra

El presentador pregunta algo y salen cuatro letras (tres en Peques), las mismas para todos. Cada uno escribe en su móvil algo que empiece por cada letra; el artículo y los acentos no cuentan. Después, cada móvil juzga varias respuestas de otros, sin nombre, y al final se vota la mejor. 100 puntos por respuesta válida, 150 si nadie más la ha puesto y 200 más para la más votada; por equipos, la media. Con menos de tres jugadores no hay jurado, y en solitario se guarda el récord. Las preguntas están en `letra.csv` (`Modo;Pregunta`) y la lógica en `letra.js`.

## Acaba el refrán

En el modo normal, con cualquier tema, y en Peques. Sale un refrán a medias y cuatro finales: uno bueno y tres inventados. No hay juez: responden todos a la vez y puntúan según el orden, de 200 a 50. Al resolverlo, el presentador lee el refrán entero. Están en `refranes.csv` y, los de Peques, más fáciles, en `refranes-peques.csv` (principio, final bueno y tres falsos). Mientras esta prueba está encendida, los refranes no salen en las demás. Se quita con el mismo botón que «Acaba la frase»: **Frases y refranes**.

## Acaba la frase

Solo en el modo canalla. Sale una frase a medias; cada jugador elige uno de sus cuatro finales y otro jugador, el juez, se queda con el mejor sin saber de quién es. El dueño gana 200 puntos y el resto nada. Todos hacen de juez una vez. Cada jugador tiene su propio mazo de 24 finales para toda la partida: en cada ronda ve 4 al azar, el que pone se descarta, y tres veces en total puede pedir otros 4. A partir de 8 jugadores se juega en varios grupos a la vez, cada uno con su juez. Con 1 o 2 jugadores decide el presentador. Cuando han elegido todos los jueces, el presentador lee en voz alta cada frase ganadora entera, y el final no se ve hasta que lo dice. Las frases (`F`) y los finales (`R`) están en `frases-canalla.csv`: hay 684 finales, así que con 28 jugadores no se repite ninguno.

## Animaciones con sonido

Las preguntas de «Vídeos míticos» y de memes llevan animaciones propias (`clips.js`, con los decorados en `decorados.js`), cada una hecha para lo que pregunta, con sonidos y melodías originales hechos con código (`sonidosclip.js`). No se usa YouTube. El sonido entra cuando el presentador acaba de leer, en la tele o en el móvil que lleva la partida, y en los que tengan el altavoz encendido. En `videos.html` se pueden ver y oír todas. Los vídeos de la lista de `videospi.js` que estén en el almacén de Cloudflare salen en lugar de la animación; el juego no los incluye. Con vídeos, en Canalla todas las preguntas de «Todos a una», «Ataque» y la apuesta final llevan uno, y cada uno se ve al menos 20 segundos.

## Modo debug

Abre `https://soseki2023.github.io/pulsa-y-ataca/?debug` (o `tele.html?debug`). En los ajustes salen jugadores automáticos, velocidad ×1 a ×8 y, durante la partida, el botón **Siguiente** (tecla N en la tele) para saltar de prueba. Sin `?debug`, en la tele y en el móvil que crea la partida se pueden añadir bots desde los ajustes (empiezan en 0 y dejan su sitio a las personas que entren). El código está en `bots.js`.

## El orden de las pruebas

Las pruebas salen mezcladas al azar, en tandas cortas de 2 o 3 preguntas, sin repetir la misma dos veces seguidas. Las reglas completas se cuentan la primera vez; cuando una prueba vuelve, solo una frase. Parejas, Dibujo y los retos salen una vez, enteros. La apuesta final es siempre la última. Cada dos o tres tandas hay un descanso con la clasificación y, si toca, la ruleta.

## La ruleta

Entre pruebas lanza gente al azar, cada vez una persona distinta. El número de tiradas sale de los jugadores: se reparten para que lance todo el mundo una vez, con un máximo de tres seguidas. La última tirada de la partida es obligatoria y la hace quien va en cabeza, aunque ya haya lanzado; puede cambiar el resultado. Por equipos, lanza uno de los mejores del equipo y el efecto es para todo el equipo. Si nadie pulsa en 10 segundos, gira sola. Se puede quitar en los ajustes.

**Buenas (5):** +300, +150, Roba 150 al rival con más puntos, Doble (su próxima pregunta tipo test; en la última tirada es +200) y Tira otra vez.

**Malas (10):**

- **Bancarrota** (negra): pierde todo.
- **Cambiazo:** cambia todos sus puntos por los del último.
- **Reparte todo** y **Reparte mitad:** entre los rivales, a partes iguales.
- **100 al último**, **150 al azar**, **150 al mejor** (el rival con más puntos) y **Mitad al azar:** los da de los suyos.
- **Rivales +50** y **Rivales +100:** los demás ganan esos puntos.

## Pausa y partida a medias

La pausa sigue en la misma pregunta, con el mismo tiempo. Si se recarga la tele o el móvil que lleva la partida, en los ajustes sale **Seguir la partida**: vuelve al principio de la ronda en la que estabais, con los puntos de cada uno. Se guarda tres horas.

## Si jugáis cada uno en su casa

Cada móvil tiene un botón de altavoz arriba a la derecha, apagado al entrar. Al encenderlo suenan en ese móvil la voz del presentador y los efectos. Las canciones también, si se envían (ver más abajo).

## Don Ronquido

Cada jugador coge objetos junto a un monstruo dormido. Dan puntos y hacen ruido; si el ruido llega a su aguante secreto (de 10 a 22), se despierta y se pierde el saco. No hay límite de objetos. Los objetos están en `OBJETOS`, en `comun.js`, y sus sonidos en `ruidos.js`.

## Jugar solo

Con una persona salen todas las pruebas. La mayoría pasa a ser «¿Qué diría yo?», Al ataque es un duelo contra el presentador, y en el dibujo pinta él. Sus dibujos están en `garabatos.js`.

## Las bromas del presentador

La clasificación sale después de cada prueba, y el presentador comenta lo que ha cambiado: líder nuevo, remontadas, caídas, empates o la recta final (`comentaTabla`, en `juego.js`). En los descansos con ruleta comenta además cómo ha ido la ronda. Las frases están en `COMENTARIOS`, y las reglas de cada prueba en `REGLAS`, las dos en `reglas.js`.

## Si alguien se sale

Al abrir otra vez el enlace le sale **Volver a la partida**. Si entra desde otra pestaña, otro navegador u otro aparato con el mismo nombre, recupera su sitio y sus puntos. Si pone otro nombre, el juego le pregunta quién es.

## El presentador

Entretiene mientras entra la gente en la sala, da la bienvenida y explica las reglas antes de cada prueba, con voz y bocadillos. Suelta un chiste antes de casi todas las pruebas, sin repetir hasta que salen los 50. Se puede saltar (botón **Saltar** o Intro) y quitar en los ajustes. Lo que dice está en `reglas.js`.

Sus frases, las preguntas y las respuestas están grabadas en la carpeta `voz`. Lo que lleva nombres de jugadores, y las frases que cambies o añadas, lo dice la voz del dispositivo.

## Cambiar las preguntas

En la sala de espera cada jugador vota un tema. Gana el más votado, los empates se deciden a suertes y, si nadie vota, sale el remix, que los mezcla todos.

Hay un archivo por tema en la carpeta `preguntas`: `cultura.csv`, `ciencias.csv`, `historia.csv`, `cine.csv` y `rosa.csv`. Edítalos con Excel o desde la web de GitHub. Una pregunta por fila, separando con punto y coma:

`Categoria;Pregunta;Correcta;Falsa1;Falsa2;Falsa3`

Las respuestas se mezclan solas. En Excel, guarda como CSV.

Las palabras para dibujar están en `dibujos.csv`: la palabra y, si quieres, otras respuestas que también valgan.

Las preguntas de La mayoría están en `mayoria.csv`, con entre 2 y 4 opciones: `Pregunta;Opcion1;Opcion2;Opcion3;Opcion4`

## Ronda musical

Las cuatro respuestas son del mismo idioma que la canción: si está en español, todas en español; si está en inglés, todas en inglés. El idioma se saca del nombre (`idioma`, en `canciones.js`, con una lista de artistas y de excepciones). Tampoco salen juntas dos versiones de la misma canción.

Cada canción suena al menos 20 segundos, aunque ya hayan respondido todos. Las canciones salen del almacén de Cloudflare: hacen falta al menos 4.

La respuesta es el nombre del archivo: `Artista - Canción.mp3`. Si al subirlo no dice de quién es, se usa el título y el artista que lleve dentro el MP3.

## Cómo se conectan los móviles

GitHub Pages solo sirve páginas, así que la tele y los móviles se hablan por servicios públicos y gratuitos: varios servidores MQTT y PeerJS, que conecta los navegadores directamente. La tele escucha por todos a la vez y cada móvil usa el primero que le funciona, con wifi o con datos.

Los nombres y las respuestas pasan por esos servicios y no son privados, así que usad motes, no datos personales. Las direcciones están en `red.js`.

## Licencias

MQTT.js, PeerJS y qrcode-generator, licencia MIT. Voz: Piper, modelo [es_ES miro](https://huggingface.co/OpenVoiceOS/pipertts_es-ES_miro) de OpenVoiceOS, licencia [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): las grabaciones de `voz` están modificadas (tono y ecualización), llevan esa misma licencia y no se pueden usar con fines comerciales. Tipografías Bowlby One y Archivo, licencia SIL OFL.

## Aspecto

- `tema.css`: colores, botones, cortinilla y podio, para el móvil y la tele.
- `espectaculo.js`: fondo de plató (`DECORADO` tiene los colores de cada prueba), confeti, monstruitos de los jugadores y clasificación animada.
- «Efectos: altos o bajos» se elige en cada aparato. Si el aparato va justo, se bajan solos.

## Modos

En los ajustes, **Preguntas** permite elegir:

- **Normal**: seis temas y el modo Canalla +18, que se votan en la sala.
- **Peques**: 1.000 preguntas para niños de 7 a 10 años, con más tiempo para responder y un presentador más amable.
- **Canalla +18** (sale en la votación): más de 2.200 preguntas para adultos, con muchas palabrotas y humor negro. El presentador insulta y remata casi todas las respuestas; las parejas llevan dibujos de doble sentido, y los dibujos y Don Ronquido, palabras soeces. En «Todos a una» y «Ataque» salen más de 80 animaciones con sonido. En Parejas, cada dibujo suelta una frase la primera vez que se destapa. Los textos están en `modos.js` y `tacos.js`.

Las preguntas están en `preguntas/peques.csv` y `preguntas/canalla.csv`; lo que dice el presentador, en `modos.js`. En la columna `Clip`, `gif:nombre` una animación de `clips.js`.


- `presentador.js`: gestos, boca y risa del presentador. Los brazos y las manos van dibujados y se calculan en cada momento. Los chistes llevan un silencio antes del remate (`REMATE` en `voces.js`), el bocadillo no lo enseña hasta que lo dice y la risa espera a que acabe la voz.

## Vídeos y canciones en los demás móviles

Se ven y se oyen en la tele o, sin tele, en el móvil que lleva la partida. Con **Enviar los vídeos y las canciones a los móviles** en «Sí» (en las ventanas **Vídeos** y **Canciones**, o en plena partida con la pausa), cada móvil baja de Cloudflare lo que va a tocar (`envio.js`). A quien no le llegue le sale la animación. Las canciones, solo a los móviles con el altavoz encendido. Los jugadores de esa partida reciben la dirección del almacén.
