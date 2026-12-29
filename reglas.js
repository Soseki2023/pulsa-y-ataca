/* Lo que dice el presentador antes de cada prueba. Cada frase es un bocadillo.
   g: en grupo, s: en solitario, c: resumen escrito que se queda en pantalla (cs: en solitario). Si cambias una frase, sonará con la voz del dispositivo hasta grabarla de nuevo. */
const REGLAS = {
  bienvenida: { t: 'Vuzz',            // { si, f }: la frase solo sale si se cumple la condición
    g: ['¡Bienvenidos a Vuzz! Soy vuestro presentador.', 'Vais a jugar varias pruebas distintas. Antes de cada una os explico, con calma, qué hay que hacer.', 'Vuestro móvil es el mando. Ahí respondéis, pulsáis y dibujáis.',
      { si: 'equipos', f: 'Jugáis por equipos: los puntos de cada uno se reparten con los demás del equipo.' }, { si: 'individual', f: 'Aquí cada uno juega para sí mismo.' },
      { si: 'ruleta', f: 'Entre prueba y prueba puede salir la ruleta, que da premios y castigos.' }, 'Gana quien tenga más puntos al final. ¡Empezamos!'],
    s: ['¡Hola! Te doy la bienvenida a Vuzz.', 'Vas a jugar varias pruebas distintas. Antes de cada una te explico, con calma, qué hay que hacer.', { si: 'ruleta', f: 'Al acabar cada prueba giramos la ruleta, que da premios y castigos.' }, 'Al final verás cuántos puntos has conseguido. ¡Empezamos!'] },
  todos: { t: 'Todos a una', ts: 'Preguntas',
    g: ['En esta prueba respondéis todos a la vez.', 'Sale una pregunta con cuatro respuestas. Tocad en el móvil la que creáis correcta.', { si: 'noPeques', f: 'Tenéis 15 segundos, y no se puede cambiar la respuesta.' }, { si: 'esPeques', f: 'Tenéis 25 segundos, y no se puede cambiar la respuesta.' }, 'Todos los que acierten ganan puntos: 200 el primero, y un poco menos cada uno de los siguientes.', 'Si falláis, no perdéis nada. Así que responded siempre.'],
    s: ['Sale una pregunta con cuatro respuestas. Toca la que creas correcta.', { si: 'noPeques', f: 'Tienes 15 segundos. Cuanto antes aciertes, más puntos: entre 200 y 50.' }, { si: 'esPeques', f: 'Tienes 25 segundos. Cuanto antes aciertes, más puntos: entre 200 y 50.' }, 'Si fallas, no pierdes nada. Así que responde siempre.'],
    c: [['Haz', 'Toca la respuesta correcta'], ['Ganas', 'De 200 a 50, según lo rápido que aciertes'], ['Si fallas', 'No pierdes nada']] },
  pulsador: { t: 'El pulsador',
    g: ['Ahora no responde todo el mundo: solo quien pulse primero.', 'La pregunta se irá escribiendo mientras la leo. Pulsad el botón rojo del móvil en cuanto sepáis la respuesta.', 'Si pulsáis antes de que acabe, se corta la pregunta, y las respuestas también. Si se ha leído la mitad, veréis media pregunta y media respuesta.', { si: 'noPeques', f: 'Quien pulsa primero tiene 7 segundos para elegir entre cuatro respuestas. Los demás, a esperar.' }, { si: 'esPeques', f: 'Quien pulsa primero tiene 14 segundos para elegir entre cuatro respuestas. Los demás, a esperar.' }, 'Si acierta, gana 200 puntos. Si falla, pierde 50.', 'Y si falla hay rebote: los demás pueden pulsar otra vez, por 150 puntos o por 100.'],
    s: ['La pregunta se irá escribiendo mientras la leo. Pulsa el botón rojo en cuanto sepas la respuesta.', { si: 'noPeques', f: 'Si pulsas antes de que acabe, se corta la pregunta, y las respuestas también. Tienes 7 segundos para elegir.' }, { si: 'esPeques', f: 'Si pulsas antes de que acabe, se corta la pregunta, y las respuestas también. Tienes 14 segundos para elegir.' }, 'Cuanto antes pulses, más puntos. Pero cuidado: si fallas, pierdes 50.'],
    c: [['Haz', 'Pulsa el botón rojo y elige la respuesta'], ['Ganas', '200 puntos. En el rebote, 150 o 100'], ['Si fallas', 'Pierdes 50']],
    cs: [['Haz', 'Pulsa el botón rojo y elige la respuesta'], ['Ganas', 'Más cuanto antes pulses'], ['Si fallas', 'Pierdes 50']] },
  parejas: { t: 'Parejas',
    g: ['Ahora, memoria. En el móvil os saldrán unas cartas boca abajo.', 'Tocad dos cartas para darles la vuelta. Si son iguales, se quedan descubiertas. Si no, se vuelven a tapar.', 'Encontrad todas las parejas antes de un minuto. Cada uno tiene sus propias cartas.', 'Gana 300 puntos quien termine primero, y los demás un poco menos, según las parejas que lleven.'],
    s: ['Ahora, memoria. Te saldrán unas cartas boca abajo.', 'Toca dos para darles la vuelta. Si son iguales, se quedan descubiertas. Si no, se vuelven a tapar.', 'Encuentra todas las parejas antes de un minuto. Cuanto antes, más puntos.'],
    c: [['Haz', 'Da la vuelta a dos cartas y busca las iguales'], ['Tiempo', 'Un minuto'], ['Ganas', 'Hasta 300 puntos si terminas antes']] },
  mayoria: { t: 'La mayoría',
    g: ['En esta prueba no hay respuestas buenas ni malas.', 'Sale una pregunta de opinión, por ejemplo: ¿playa o montaña?', 'No respondáis lo que pensáis vosotros. Responded lo que creáis que va a elegir más gente del grupo.', 'Solo ganan puntos los que hayan elegido la respuesta más votada. Y los más rápidos, más.'],
    c: [['Haz', 'Elige lo que creas que votará más gente'], ['Ganas', 'De 200 a 50 si estás con la mayoría'], ['Si no', 'No pierdes nada']] },
  opino: { t: '¿Qué diría yo?',              // La mayoría, con una o dos personas
    g: ['Como sois dos, aquí no hay mayoría que valga. Así que vais a adivinar lo que pienso yo.', 'Sale una pregunta de opinión, por ejemplo: ¿playa o montaña?', 'No respondáis lo que pensáis vosotros. Responded lo que creáis que elegiría yo.', 'Si acertáis mi respuesta, ganáis puntos. Y el más rápido, más. Pista: soy un señor de traje.'],
    s: ['En esta prueba vas a adivinar lo que pienso yo.', 'Sale una pregunta de opinión, por ejemplo: ¿playa o montaña?', 'No respondas lo que piensas tú. Responde lo que creas que elegiría yo.', 'Si aciertas mi respuesta, ganas puntos. Pista: soy un señor de traje.'],
    c: [['Haz', 'Elige lo que creas que diría el presentador'], ['Ganas', 'De 200 a 50, según la rapidez'], ['Si fallas', 'No pierdes nada']] },
  musica: { t: 'Dale al play',
    g: ['Subid el volumen, que va a sonar una canción.', 'En el móvil veréis cuatro títulos. Tocad el de la canción que está sonando.', 'Todos los que acierten ganan puntos, y los más rápidos, más. Si falláis, no perdéis nada.'],
    s: ['Sube el volumen, que va a sonar una canción.', 'Verás cuatro títulos. Toca el de la canción que está sonando.', 'Cuanto antes aciertes, más puntos.'],
    c: [['Haz', 'Toca el título de la canción que suena'], ['Ganas', 'De 200 a 50, según lo rápido que aciertes'], ['Si fallas', 'No pierdes nada']] },
  ataque: { t: 'Al ataque',
    g: ['Aquí se responde como al principio: una pregunta, cuatro respuestas, y todos a la vez.', 'La diferencia es que los más rápidos en acertar podrán elegir un ataque.', 'Primer ataque: robar 150 puntos a un rival.', 'Segundo ataque: congelar a un rival, que no podrá responder la siguiente pregunta hasta pasados 5 segundos.', 'Y tercera opción: no atacar a nadie, y que vuestra próxima pregunta valga el doble.'],
    c: [['Haz', 'Acierta rápido y elige tu ataque'], ['Robar', '150 puntos de un rival'], ['Congelar', 'El rival empieza 5 segundos tarde'], ['Doblar', 'Tu próxima pregunta vale el doble']] },
  dibujo: { t: 'Pinta y adivina',
    g: ['Ahora toca dibujar. Uno dibuja con el dedo en su móvil, y los demás intentan adivinar qué es.', 'Vais por turnos, así que os tocará a todos.', 'Si te toca, elige una de las tres palabras y dibújala. No vale escribir letras ni números.', 'Los demás, escribid en el móvil lo que creáis que es. Podéis probar todas las veces que queráis.', 'Quien lo adivina gana puntos, y los más rápidos, más. Y quien dibuja gana más cuanta más gente lo acierte.'],
    c: [['Si dibujas', 'Elige palabra y píntala, sin letras'], ['Si adivinas', 'Escribe qué es, las veces que quieras'], ['Ganas', 'Hasta 200 puntos, dibujando o adivinando']] },
  ronca: { t: 'Don Ronquido',
    g: ['Os presento a Don Ronquido. Duerme como un tronco, y guarda en su cuarto un montón de cosas.', 'En el móvil tenéis dos botones: coger otra cosa, o salir con lo que llevéis.', 'Cada cosa da puntos, pero también hace ruido. Una cuchara, casi nada. Una gallina, ya os imagináis.', 'Si hacéis demasiado ruido, se despierta y perdéis todo el saco. Aguanta entre 10 y 22, pero nadie sabe cuánto exactamente.', 'Cada uno va por su cuenta. Si otro lo despierta, a vosotros no os pasa nada: se vuelve a dormir enseguida.', 'Tenéis 25 segundos. Podéis coger todo lo que queráis. O todo lo que os atreváis.'],
    s: ['Te presento a Don Ronquido. Duerme como un tronco, y guarda en su cuarto un montón de cosas.', 'En el móvil tienes dos botones: coger otra cosa, o salir con lo que lleves.', 'Cada cosa da puntos, pero también hace ruido. Una cuchara, casi nada. Una gallina, ya te imaginas.', 'Si haces demasiado ruido, se despierta y pierdes todo el saco. Aguanta entre 10 y 22, pero nadie sabe cuánto exactamente.', 'Tienes 25 segundos. Puedes coger todo lo que quieras. O todo lo que te atrevas.'],
    c: [['Haz', 'Coge cosas y sal antes de que se despierte'], ['Ganas', 'Lo que lleves en el saco al salir'], ['Si se despierta', 'Pierdes todo el saco'], ['Aguanta', 'Entre 10 y 22 de ruido']] },
  duelo: { t: 'Duelo conmigo',                // Al ataque, sin rivales
    g: ['Ahora te enfrentas a mí. Yo empiezo con mil puntos.', 'Sale una pregunta. Si la aciertas, eliges un ataque.', 'Puedes robarme 150 puntos. Puedes congelarme, y así no podré robarte si fallas. O puedes hacer que tu próxima pregunta valga el doble.', 'Pero si fallas, ataco yo, y te quito 150.'],
    c: [['Si aciertas', 'Robas 150, me congelas o doblas la próxima'], ['Si fallas', 'El presentador te roba 150'], ['Congelar', 'Te protege en tu siguiente fallo']] },
  garabatos: { t: 'Mis garabatos',            // Pinta y adivina, con una sola persona
    g: ['Ahora dibujo yo, y tú adivinas qué es.', 'El dibujo irá saliendo poco a poco. Escribe en el móvil lo que creas que es, las veces que quieras.', 'Cuanto antes lo adivines, más puntos: de 200 a 50.', 'Si tardas mucho, te doy la primera letra. Y no te rías, que hice lo que pude.'],
    c: [['Haz', 'Escribe qué estoy dibujando'], ['Tiempo', '40 segundos por dibujo'], ['Ganas', 'De 200 a 50, según lo que tardes']] },
  patata: { t: 'Patata caliente',
    g: ['Este juego va de quitarse un globo de encima antes de que explote.', 'El globo aparece en el móvil de alguien, con una pregunta. Si la acierta, el globo pasa a otra persona y gana 50 puntos.', 'Si falla, le sale otra pregunta, y el globo sigue en su móvil hasta que acierte.', 'Mientras tanto, el globo se hincha. Quien lo tenga cuando explote, pierde 150 puntos.', 'Si no lo tenéis, atentos, que os puede llegar en cualquier momento.'],
    s: ['En tu móvil hay un globo que se va hinchando.', 'Acierta todas las preguntas que puedas antes de que explote. Cada acierto son 50 puntos.', 'Si fallas, te sale otra pregunta.'],
    c: [['Haz', 'Acierta la pregunta para pasar el globo'], ['Ganas', '50 puntos por cada pase'], ['Si te explota', 'Pierdes 150']],
    cs: [['Haz', 'Acierta todas las preguntas que puedas'], ['Ganas', '50 puntos por acierto'], ['Termina', 'Cuando explota el globo']] },
  simon: { t: 'Simón',
    g: ['Ahora, memoria. Hay cuatro colores, y cada uno tiene su sonido.', 'Se encienden en un orden. Cuando acaben, repetidlo en vuestro móvil.', 'Cada vez se añade un color más. Quien se equivoque queda fuera.', 'Gana quien llegue más lejos: 300 puntos. Los demás, un poco menos.'],
    s: ['Ahora, memoria. Hay cuatro colores, y cada uno tiene su sonido.', 'Se encienden en un orden. Cuando acaben, repítelo en tu móvil.', 'Cada vez se añade un color más. Cuanto más lejos llegues, más puntos.'],
    c: [['Haz', 'Repite los colores en el mismo orden'], ['Cada vez', 'Se añade un color más'], ['Si fallas', 'Quedas fuera'], ['Ganas', 'Hasta 300 puntos']] },
  toques: { t: 'Dedos locos',
    g: ['Empiezan los retos. Son tres, muy cortos. El primero es de dedos.', 'Tocad la pantalla todas las veces que podáis durante 8 segundos.', 'Quien más toques dé gana 300 puntos, y los demás, un poco menos.'],
    s: ['Empiezan los retos. Son tres, muy cortos. El primero es de dedos.', 'Toca la pantalla todas las veces que puedas durante 8 segundos.'],
    c: [['Haz', 'Toca la pantalla sin parar'], ['Tiempo', '8 segundos'], ['Ganas', 'Hasta 300 puntos']] },
  crono: { t: 'Reloj a ciegas',
    g: ['Segundo reto. Os diré un tiempo, por ejemplo, 12 segundos.', 'Un cronómetro empezará a contar en vuestro móvil. Cuando creáis que ha llegado a ese tiempo, tocad la pantalla.', 'El truco es que, a los dos segundos, los números desaparecen. Tendréis que contar de cabeza.', 'Gana quien se quede más cerca, por arriba o por abajo.'],
    s: ['Segundo reto. Te diré un tiempo, por ejemplo, 12 segundos.', 'Un cronómetro empezará a contar. Cuando creas que ha llegado a ese tiempo, toca la pantalla.', 'El truco es que, a los dos segundos, los números desaparecen. Tendrás que contar de cabeza.'],
    c: [['Haz', 'Toca cuando creas que se cumple el tiempo'], ['Ojo', 'A los 2 segundos no se ven los números'], ['Ganas', 'Hasta 300 puntos si te acercas más']] },
  semaforo: { t: 'Semáforo',
    g: ['Último reto: reflejos. La pantalla de vuestro móvil estará en rojo.', 'No toquéis nada todavía. En algún momento se pondrá verde.', 'Cuando se ponga verde, tocad lo más rápido que podáis. Gana el más rápido.', 'Quien toque en rojo, queda fuera del reto.'],
    s: ['Último reto: reflejos. La pantalla estará en rojo.', 'No toques nada todavía. Cuando se ponga verde, toca lo más rápido que puedas.', 'Si tocas en rojo, quedas fuera del reto.'],
    c: [['Haz', 'Espera al verde y toca rápido'], ['Ganas', 'Hasta 300 puntos'], ['Si tocas en rojo', 'Quedas fuera']] },
  refranes: { t: 'Acaba el refrán', g: ['Sale un refrán a medias y cuatro finales.', 'Tocad el bueno. Los otros tres me los he inventado yo, y no estoy nada arrepentido.', 'Quien antes acierta, más puntos gana. Si falláis, no perdéis nada.'],
    s: ['Sale un refrán a medias y cuatro finales.', 'Toca el bueno. Los otros tres me los he inventado yo, y no estoy nada arrepentido.', 'Cuanto antes aciertes, más puntos ganas. Si fallas, no pierdes nada.'],
    c: [['Haz', 'Toca el final del refrán'], ['Ganas', 'Hasta 200 puntos, según lo rápido que seas'], ['Si fallas', 'No pierdes nada']] },
  letra: { t: 'Al pie de la letra',
    g: ['Yo pregunto algo, y salen cuatro letras. Las mismas para todos.', 'Escribid en el móvil una respuesta que empiece por cada letra. Vale una palabra o una frase corta.', { si: 'jurado', f: 'Después, el jurado sois vosotros. Os llegarán respuestas de otros, sin nombre, y decidís si valen.' }, { si: 'jurado', f: 'Cada respuesta buena son 100 puntos. Si no la ha puesto nadie más, 150.' }, { si: 'jurado', f: 'Y al final se vota la más graciosa, que se lleva otros 200.' }],
    s: ['Yo pregunto algo, y salen cuatro letras.', 'Escribe una respuesta que empiece por cada letra. Vale una palabra o una frase corta.', 'Son 100 puntos por cada una. Y si las tienes todas, cuanto antes acabes, más puntos.'],
    c: [['Haz', 'Escribe algo que empiece por cada letra'], ['Jurado', 'Decidís entre todos qué vale'], ['Ganas', '100 cada una, 150 si es única'], ['La más graciosa', '200 puntos más']],
    cs: [['Haz', 'Escribe algo que empiece por cada letra'], ['Ganas', '100 cada una, y más si acabas pronto']] },
  frases: { t: 'Acaba la frase', g: ['Sale una frase a medias y cada uno elige un final.', 'Tres veces en toda la partida puedes pedir otros cuatro finales.', 'Un jugador hace de juez y se queda con el mejor, sin saber de quién es. Todos seréis jueces.', 'El dueño del final elegido gana 200 puntos. El resto, nada.'],
    c: [['Juegas', 'Elige el final más bruto de los cuatro'], ['Si eres juez', 'Quédate con el mejor, sin saber de quién es'], ['Cambiar', 'Tres veces en toda la partida'], ['Ganas', '200 si eligen el tuyo. El resto, nada']] },
  frasesyo: { t: 'Acaba la frase', g: ['Sale una frase a medias y cuatro finales.', 'Elegid el que creáis que más gracia me hace a mí. Si acertáis, 200 puntos.'], s: ['Sale una frase a medias y cuatro finales.', 'Elige el que creas que más gracia me hace a mí. Si aciertas, 200 puntos.'],
    c: [['Haz', 'Elige el final que más gracia me haga'], ['Ganas', '200 si aciertas'], ['Si fallas', 'No pierdes nada']] },
  final: { t: 'La apuesta final',
    g: ['Llegamos a la última prueba. Es una sola pregunta, y podéis apostar vuestros puntos.', 'Primero os diré solo la categoría. Con eso, elegid en el móvil cuánto apostáis: nada, un cuarto, la mitad o todo.', 'Después sale la pregunta, con cuatro respuestas.', 'Si acertáis, ganáis lo que hayáis apostado. Si falláis, lo perdéis.', 'Si vais por detrás, este es el momento de arriesgar.'],
    s: ['Llegamos a la última prueba. Es una sola pregunta, y puedes apostar tus puntos.', 'Primero te diré solo la categoría. Con eso, elige cuánto apuestas: nada, un cuarto, la mitad o todo.', 'Si aciertas, ganas lo que hayas apostado. Si fallas, lo pierdes.'],
    c: [['Haz', 'Mira la categoría y elige cuánto apuestas'], ['Si aciertas', 'Ganas lo apostado'], ['Si fallas', 'Lo pierdes']] },
  ruleta: { t: 'La ruleta',
    g: ['Hora de la ruleta. Lanza alguien por sorteo, y cada vez una persona distinta.', 'Si te toca, verás un botón en el móvil para lanzarla.', 'Las casillas verdes son premios. Las rojas son castigos, y casi siempre regalan tus puntos a otros.', 'Y la negra es la bancarrota: te quedas a cero. ¡Suerte!'],
    s: ['Hora de la ruleta. Verás un botón para lanzarla.', 'Las casillas verdes son premios. Las rojas, castigos. Y la negra es la bancarrota: te quedas a cero. ¡Suerte!'],
    c: [['Verde', 'Premio'], ['Rojo', 'Castigo'], ['Negro', 'Bancarrota: te quedas a cero']] },
  ultima: { t: 'La última tirada',
    g: ['Ya no hay más preguntas, pero queda una última tirada de ruleta.', 'La lanza quien va en cabeza. Y ojo, que todavía puede perderlo todo.'], s: ['Ya no hay más preguntas, pero queda una última tirada de ruleta.', 'Ojo, que todavía puedes perderlo todo.'] }
};
// Bromas después de cada clasificación. No llevan nombres para poder grabarlas: el nombre sale escrito en el bocadillo.
const COMENTARIOS = {
  ultimo: ['El último puesto también tiene su mérito: desde ahí se ve jugar a todos los demás.', 'Tranquilidad. Las grandes remontadas empiezan exactamente así de mal.', 'No vas perdiendo. Vas dejando ventaja, que es de buena educación.', 'He mirado la clasificación del revés y vas en cabeza.', 'Estás guardando lo mejor para el final. Muy bien guardado, además.', 'Alguien tenía que sujetar la tabla por abajo. Gracias por tu servicio.', 'Si esto fuera golf, irías ganando.', 'Tus puntos están de camino. Han salido en el autobús de las nueve.', 'No mires la tabla. Mira al frente, respira, y prueba a tocar la respuesta correcta.', 'Lo importante es participar. Y tú estás participando muchísimo.', 'Un aplauso, que también anima. Y ahora mismo le hace falta.', 'Desde el último puesto solo se puede subir. Yo a eso lo llamo tener futuro.'],
  fallos: ['Hay que reconocer la constancia: ha fallado con mucha seguridad.', 'Ha respondido rápido y sin dudar. Mal, pero sin dudar.', 'De los errores se aprende. Con esta prueba, da para un máster.', 'Las otras tres respuestas también tienen derecho a que alguien las toque.', 'No es que no lo supiera. Es que lo sabía de otra manera.', 'Para la próxima, un consejo: la correcta suele ser la otra.', 'Ha acertado en todo menos en las respuestas.', 'Se lo sabía. Lo que pasa es que el dedo opinaba distinto.', 'Eso no son fallos. Son respuestas adelantadas a su tiempo.', 'Tanta puntería para esquivar la buena también es un talento.'],
  // Al que pulsa antes de que acabe la pregunta y falla.
  prisas: ['¡Ja, ja, ja! Eso te pasa por ir demasiado rápido.', '¡Ja, ja, ja! Tanta prisa para llegar antes al error.', '¡Ja, ja! Si me hubieras dejado terminar… Pero no, tú a lo tuyo.', '¡Ja, ja, ja! El dedo ha llegado antes que la cabeza.', '¡Ja, ja! Me cortas a media frase, y encima fallas. Qué bonito.', '¡Ja, ja, ja! Has sido más rápido que la pregunta. Y que la respuesta, también.', '¡Ja, ja! Las prisas son malas consejeras. Y peores concursantes.', '¡Ja, ja, ja! La próxima vez prueba a leer. Es una técnica antigua, pero funciona.', '¡Ja, ja! Has pulsado con mucha fe. Con pocos datos, pero con mucha fe.', '¡Ja, ja, ja! Récord de velocidad. Lástima que esto no sea una carrera.', '¡Ja, ja! ¿Tenías el horno encendido? Porque menuda prisa.', '¡Ja, ja, ja! Media pregunta, media respuesta, y ningún punto.'],
  // Cuando roba puntos en el duelo.
  robo: ['¡Ja, ja! Fallo tuyo, puntos míos.', '¡Ja, ja, ja! Con esto me pago el alquiler del traje.', '¡Ja, ja! Gracias. No tenías por qué molestarte.', '¡Ja, ja, ja! Estos puntos estarán mejor conmigo.', '¡Ja, ja! No es nada personal. Bueno, un poco sí.', '¡Ja, ja, ja! Sigue así, que me compro otro traje.'],
  desastre: ['Vaya prueba. He visto sillas con más aciertos.', 'Entre todos no hemos juntado ni un aprobado. Pero qué buen ambiente.', 'Voy a hacer como que no he visto los resultados.', 'Tranquilos, que esto no sale de aquí. Bueno, de aquí y del grupo de WhatsApp.', 'Si alguien pregunta, las preguntas eran dificilísimas.', 'He tenido que mirar dos veces el marcador, por si estaba apagado.'],
  bien: ['Pero bueno, ¡qué nivel! ¿Quién os ha pasado las respuestas?', 'Qué barbaridad de aciertos. Voy a tener que ponerlo más difícil.', 'Hoy habéis venido desayunados. Enhorabuena.', 'Casi todo bien. Me estáis dejando sin chistes.'],
  igualado: ['Esto está muy apretado ahí arriba. Que nadie se relaje.', 'Van tan juntos que podrían compartir silla.', 'Por ahí arriba se están pisando los talones. Y alguno, los dedos.'],
  escapado: ['En cabeza va tan lejos que hay que llamarle con prefijo.', 'Alguien se está escapando. Ya sabéis a quién atacar.', 'Quien va en cabeza ya está pensando dónde poner el trofeo. No hay trofeo, pero no se lo digáis.'],
  solo: ['Vas en última posición. También en primera, así que alegría.', 'Nadie te ha adelantado. Es la ventaja de jugar sin compañía.', 'De los errores se aprende. Tú sigue, que vas a acabar sabiendo muchísimo.', 'Buen ritmo. El público, que soy yo, está entregado.', 'Si fallas y nadie lo ve, ¿cuenta como fallo? Sí. Lo he visto yo.']
};
// Lo que cuenta en la sala mientras entra la gente. La primera que toque sale siempre al principio.
const ESPERA = [
  { si: 'tele', f: 'Escanead el código con la cámara del móvil y poned vuestro nombre.' },
  { si: 'sinTele', f: 'Compartid el enlace o enseñad el código para que entren los demás.' },
  { si: 'equipos', f: 'Elegid equipo en el móvil. Si no, ya lo elijo yo por vosotros.' },
  'Id calentando los dedos, que los vais a necesitar.',
  'Consejo: que nadie llegue con la batería al cinco por ciento.',
  'Mirad bien a quien tenéis al lado. Dentro de un rato le estaréis robando puntos.',
  'Si alguien no consigue entrar, que pruebe con datos en vez de wifi.',
  'Yo no tengo prisa. Llevo el traje puesto desde esta mañana.',
  'He visto dedos más rápidos en un concurso de siestas.',
  'Quien tarde en entrar, que luego no se queje de la ruleta.',
  'El código está ahí, bien grande. Más grande ya sería una valla publicitaria.',
  'Poned un nombre corto, que luego tengo que leerlo yo.',
  'Aprovechad para ir al baño. Luego no paro.',
  'Quien haya entrado ya, que ayude al de al lado. Y luego, que le gane.',
  'Id pensando la excusa por si perdéis.'
];
// De quien lo ha dibujado se queja una vez por partida.
const MONIGOTE = [
  'Si estoy mal dibujado, no es culpa mía. El inútil de mi creador no sabe hacer ni un monigote.',
  '¿Me veis raro? Es que mi creador suspendió plástica. Dos veces.',
  'Mi creador tardó horas en dibujarme. Se le nota en las manos. En las mías, digo.',
  'Me dibujaron la cabeza así de grande porque al inútil de mi creador se le fue el lápiz.',
  'Si me muevo raro, quejaos a mi creador. Yo le pedí un cuerpo, y mirad lo que me puso.',
  'Mi creador quiso dibujar un presentador elegante. Le salió un muñeco con traje. Muy guapo, eso sí.'
];
// Chistes y chascarrillos: uno antes de cada prueba y alguno en la sala. No se repiten hasta que salen todos.
const CHISTES = [
  'Me han pedido que sea imparcial. Me ha costado, pero voy con todos por igual de mal.',
  'Este traje es alquilado. Si gana alguien rápido, me devuelven la mitad.',
  'He ensayado esto delante del espejo. El espejo me ganó.',
  '¿Que por qué no tengo pelo? Porque lo que me sobra es presencia.',
  'La barba no es de adorno. Es donde guardo las respuestas.',
  'Tengo las manos en los bolsillos porque ahí están vuestros puntos.',
  'Mi peluquero es el más feliz del mundo: cobra y no trabaja.',
  'Dicen que lo importante es participar. Lo dicen siempre los que pierden.',
  'Aquí no se hacen trampas. Se llaman estrategias.',
  'Recordad: el último también sale en la foto. Al fondo.',
  'Si alguien se aburre, que levante la mano. La otra, que siga pulsando.',
  'Hay gente con reflejos felinos. Y luego estáis vosotros, que también tenéis encanto.',
  'He visto tortugas con más prisa. Y con mejor puntería.',
  'Tranquilidad, que esto no puntúa para la jubilación.',
  'Quien diga que es la wifi, pierde diez puntos de dignidad.',
  'Si falláis, poned cara de que era a propósito. A mí me funciona.',
  'No os preocupéis por hacer el ridículo. Para eso habéis venido.',
  'Mi abuela juega a esto con guantes de cocina y os saca trescientos puntos.',
  'El que calla otorga. Y el que no pulsa, también.',
  'Me encanta el olor a derrota ajena por la tarde.',
  'Van dos y se cae el del medio.',
  '¿Qué hace una abeja en el gimnasio? Zumba.',
  '¿Qué le dice un pez a otro? Nada.',
  '¿Qué le dice un techo a otro? Techo de menos.',
  '¿Cuál es el colmo de un electricista? Que su mujer se llame Luz y sus hijos le sigan la corriente.',
  '¿Cuál es el colmo de un jardinero? Que le dejen plantado.',
  '¿Cuál es el café más peligroso del mundo? El ex preso.',
  '¿Qué hace un perro con un taladro? Taladrando.',
  '¿Cómo se despiden los químicos? Ácido un placer.',
  '¿Cómo se queda un mago después de comer? Magordito.',
  '¿Por qué el libro de matemáticas está triste? Porque tiene muchos problemas.',
  '¿Qué le dice el cero al ocho? Bonito cinturón.',
  '¿Qué le dice una impresora a otra? ¿Esa hoja es tuya o es una impresión mía?',
  '¿Cuál es el animal más antiguo? La cebra, porque está en blanco y negro.',
  '¿Qué hace un informático cuando tiene frío? Cierra las ventanas.',
  '¿Por qué los esqueletos no pelean entre ellos? Porque no tienen agallas.',
  '¿Qué pide un zombi en un restaurante? Al camarero.',
  'Ayer conté un chiste de vampiros. No tuvo gracia, pero dejó marca.',
  'Tengo un chiste sobre el tiempo, pero se me ha pasado.',
  'Iba a contar un chiste de ascensores, pero tiene sus altibajos.',
  'Fui a una fiesta de globos. Fue la bomba, pero me fui desinflado.',
  'Le pedí al móvil que me contara un chiste y me enseñó mi saldo.',
  'Mi memoria es buenísima. ¿De qué estábamos hablando?',
  'Hice un curso de paciencia por internet. Lo dejé porque tardaba en cargar.',
  'Soy tan elegante que hasta mis errores llevan corbata.',
  'Me dijeron: sé tú mismo. No me dijeron que fuera tan caro.',
  'He preguntado al jurado quién es el mejor. El jurado soy yo, y soy yo.',
  'Si oís un ruido, es mi zapato. Son nuevos y tienen mucho que decir.',
  'Prometo ser breve. También prometí ir al gimnasio.',
  'A ver esos pulgares. Que se note que lleváis todo el año entrenando en el sofá.'
];
const OBJETIVO = n => `¡${n} segundos!`;
// Temas de las preguntas: cada uno es un archivo de la carpeta «preguntas». El remix los mezcla todos.
const TEMAS = [['cultura', 'Cultura general', '#1F5FD6'], ['ciencias', 'Ciencias', '#118A4E'], ['historia', 'Historia', '#A8480A'], ['cine', 'Cine y tele de los 80 y 90', '#7A2BBF'], ['rosa', 'Salsa rosa', '#D6247F'], ['remix', 'Remix de todo', '#17130F']];
const ronquidoDice = n => `Se despertaba con ${n} de ruido.`;
const VOTAD = 'Votad el tema de las preguntas en vuestro móvil. Gana el más votado.';
const INVITA = '¿Os atrevéis con mi concurso? Poned vuestro nombre y entrad, ¡que esto despega!';
const COMPLETO = '¡Estamos todos! Empezamos en unos segundos.';
const YA_SOMOS = (n, faltan) => faltan === 1 ? '¡Solo falta uno!' : faltan === 2 ? '¡Ya solo faltan dos!' : `¡Ya somos ${n}!`;
// nombre del archivo de voz de cada frase
function claveVoz(t) { let h = 2166136261; for (const c of t.normalize('NFC')) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }

// Las reglas completas se cuentan la primera vez; cuando una prueba vuelve, solo una de estas frases.
const VUELVE = {
  refranes: ['Más refranes. Hoy vuestra abuela estaría orgullosa.', 'Vuelven los refranes. Y mis finales inventados, que son mejores.'],
  todos: ['Otra vez preguntas. Cuatro respuestas, y gana más quien antes acierte.', 'Volvemos a las preguntas. Rapidez y buena letra.'],
  pulsador: ['¡Vuelve el pulsador! Ya sabéis: el botón rojo, y sin precipitarse.', 'Otra vez el pulsador. Dedo preparado.'],
  mayoria: ['Vuelve la mayoría. No vale lo que piensas tú, sino lo que votará la gente.', 'Otra de opiniones. A pensar como los demás.'],
  opino: ['Otra vez, a adivinar lo que pienso yo.', 'Volvemos a mis gustos, que son excelentes.'],
  musica: ['Más música. Oídos bien abiertos.', 'Vuelven las canciones. Sin cantar, por favor.'],
  ataque: ['¡Vuelven los ataques! Acierta rápido y elige a tu víctima.', 'Otra ronda de ataques. Id pensando a quién le tenéis ganas.'],
  duelo: ['Segundo asalto contra mí. Yo sigo con los puntos que tenía.', 'Vuelve nuestro duelo. Donde lo dejamos.'],
  ronca: ['Don Ronquido se ha vuelto a dormir. ¿Otra visita a su cuarto?', 'Vuelta al cuarto de Don Ronquido. De puntillas.'],
  letra: ['Otra vez, al pie de la letra. Pregunta nueva y letras nuevas.', 'Vuelven las letras. Y el jurado, que sois vosotros.'],
  patata: ['¡Vuelve el globo! Acertad y pasadlo.', 'Otro globo que se hincha. Ya sabéis cómo acaba.']
};
