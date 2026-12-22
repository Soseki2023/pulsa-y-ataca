/* Lo que dice el presentador antes de cada prueba. Cada frase es un bocadillo.
   g: en grupo, s: en solitario. Si cambias una frase, sonará con la voz del dispositivo hasta grabarla de nuevo. */
const REGLAS = {
  bienvenida: { t: 'Pulsa y Ataca',            // { si, f }: la frase solo sale si se cumple la condición
    g: ['¡Bienvenidos a Pulsa y Ataca! Soy vuestro presentador.', 'Os esperan varias pruebas. Antes de cada una os cuento las reglas.', 'Vuestro móvil es el mando: ahí respondéis, pulsáis y competís.',
      'Quien duda, pierde: cuanto antes acertéis, más puntos.', { si: 'equipos', f: 'Jugáis por equipos, así que los puntos de cada uno cuentan para todos.' }, { si: 'individual', f: 'Aquí cada uno va por su cuenta. Ya seréis amigos luego.' },
      { si: 'ruleta', f: 'Entre prueba y prueba gira la ruleta, y puede cambiarlo todo.' }, 'Al final, gana quien más puntos tenga. ¡Que empiece el juego!'],
    s: ['¡Hola! Te doy la bienvenida a Pulsa y Ataca.', 'Te esperan varias pruebas. Antes de cada una te cuento las reglas.', 'Cuanto antes aciertes, más puntos.', { si: 'ruleta', f: 'Entre prueba y prueba gira la ruleta, y puede cambiarlo todo.' }, 'Al final verás si bates tu récord. ¡Que empiece el juego!'] },
  todos: { t: 'Todos a una', ts: 'Preguntas', g: ['Primera regla: aquí responden todos.', 'Mirad la pregunta y tocad la respuesta en el móvil.', 'Puntúan todos los que aciertan. El primero se lleva 200 puntos, y va bajando.'],
    s: ['Mira la pregunta y toca la respuesta.', 'Cuanto antes aciertes, más puntos: de 200 a 50.'] },
  pulsador: { t: 'El pulsador', g: ['Llega el pulsador. Pulsad en cuanto sepáis la respuesta.', 'Al pulsar veréis las opciones, y tendréis 7 segundos para elegir.', 'Cuenta el orden en que pulsáis. Pero cuidado: fallar resta 50 puntos.'],
    s: ['Pulsa en cuanto sepas la respuesta.', 'Al pulsar verás las opciones, y tendrás 7 segundos para elegir.', 'Cuanto antes pulses, más puntos. Pero cuidado: fallar resta 50.'] },
  parejas: { t: 'Parejas', g: ['Ahora, memoria. Cada uno tiene su propio tablero.', 'Dad la vuelta a las cartas de dos en dos y encontrad todas las parejas.', 'Tenéis un minuto. Gana quien termine antes.'],
    s: ['Ahora, memoria. Da la vuelta a las cartas de dos en dos.', 'Encuentra todas las parejas lo antes posible. Tienes un minuto.'] },
  mayoria: { t: 'La mayoría', g: ['Aquí no hay respuesta correcta.', 'Tenéis que adivinar qué va a responder la mayoría.', 'Solo puntúan los que estén en ella. Y los más rápidos, más.'] },
  musica: { t: 'Dale al play', g: ['Subid el volumen, que va a sonar una canción.', 'Elegid cuál es entre las cuatro opciones. Los más rápidos se llevan más puntos.'],
    s: ['Sube el volumen, que va a sonar una canción.', 'Elige cuál es. Cuanto antes la aciertes, más puntos.'] },
  ataque: { t: 'Al ataque', g: ['Se acabó la amistad. Es hora de atacar.', 'Responded a la pregunta. Los más rápidos en acertar podrán atacar.', 'Podéis robar 150 puntos, congelar a un rival o doblar vuestra próxima pregunta.'] },
  dibujo: { t: 'Pinta y adivina', g: ['Uno dibuja y los demás adivinan.', 'Quien dibuja elige una palabra y tiene un minuto. Prohibido escribir letras.', 'Los demás, escribid qué es en el móvil. Puntúan todos los que acierten.', 'Y cuantos más lo adivinen, más gana quien dibuja.'] },
  patata: { t: 'Patata caliente', g: ['Patata caliente, pero con un globo que no deja de hincharse.', 'Si os llega, acertad una pregunta para pasarlo. Cada pase suma 50 puntos.', 'Quien lo tenga cuando explote, pierde 150.'],
    s: ['Este globo no deja de hincharse.', 'Acierta todas las que puedas antes de que explote. Son 50 puntos por acierto.'] },
  toques: { t: 'Dedos locos', g: ['Un reto de dedos. Tocad la pantalla tan rápido como podáis.', 'Tenéis 8 segundos.'], s: ['Un reto de dedos. Toca la pantalla tan rápido como puedas.', 'Tienes 8 segundos.'] },
  crono: { t: 'Reloj a ciegas', g: ['Parad el cronómetro en 7 segundos exactos.', 'Eso sí: a los dos segundos dejaréis de verlo.'], s: ['Para el cronómetro en 7 segundos exactos.', 'Eso sí: a los dos segundos dejarás de verlo.'] },
  semaforo: { t: 'Semáforo', g: ['Esperad a que se ponga verde y tocad lo más rápido posible.', 'Si tocáis en rojo, quedáis fuera.'], s: ['Espera a que se ponga verde y toca lo más rápido posible.', 'Si tocas en rojo, quedas fuera.'] },
  final: { t: 'La apuesta final', g: ['Última prueba. Una sola pregunta, y os lo jugáis todo.', 'Veréis la categoría y apostaréis parte de vuestros puntos.', 'Si acertáis, ganáis lo apostado. Si falláis, lo perdéis.'],
    s: ['Última prueba. Una sola pregunta, y te lo juegas todo.', 'Verás la categoría y apostarás parte de tus puntos.', 'Si aciertas, ganas lo apostado. Si fallas, lo pierdes.'] },
  ruleta: { t: 'La ruleta', g: ['Hora de la ruleta. Lanza quien ha ganado la ronda, y después, alguien por sorteo.', 'En verde, premios. En rojo, castigos. Y en negro, la bancarrota.', 'Hay el doble de castigos que de premios. ¡Suerte!'],
    s: ['Hora de la ruleta. En verde, premios. En rojo, castigos.', 'Y en negro, la bancarrota. ¡Suerte!'] },
  ultima: { t: 'La última tirada', g: ['Queda una última tirada, y la hace quien va en cabeza.', 'Ojo, que todavía puede perderlo todo.'], s: ['Queda una última tirada.', 'Ojo, que todavía puedes perderlo todo.'] }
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
  'Id pensando la excusa por si perdéis.'
];
const COMPLETO = '¡Estamos todos! Empezamos en unos segundos.';
const YA_SOMOS = (n, faltan) => faltan === 1 ? '¡Solo falta uno!' : faltan === 2 ? '¡Ya solo faltan dos!' : `¡Ya somos ${n}!`;
// nombre del archivo de voz de cada frase
function claveVoz(t) { let h = 2166136261; for (const c of t.normalize('NFC')) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
