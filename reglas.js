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
  pulsador: { t: 'El pulsador', g: ['Llega el pulsador. El primero que pulsa bloquea a los demás y responde.', 'Tendrá 7 segundos para elegir. Si acierta, se lleva 200 puntos.', 'Si falla, pierde 50 y hay rebote para el resto, por un poco menos.'],
    s: ['Pulsa en cuanto sepas la respuesta.', 'Al pulsar verás las opciones, y tendrás 7 segundos para elegir.', 'Cuanto antes pulses, más puntos. Pero cuidado: fallar resta 50.'] },
  parejas: { t: 'Parejas', g: ['Ahora, memoria. Cada uno tiene su propio tablero.', 'Dad la vuelta a las cartas de dos en dos y encontrad todas las parejas.', 'Tenéis un minuto. Gana quien termine antes.'],
    s: ['Ahora, memoria. Da la vuelta a las cartas de dos en dos.', 'Encuentra todas las parejas lo antes posible. Tienes un minuto.'] },
  mayoria: { t: 'La mayoría', g: ['Aquí no hay respuesta correcta.', 'Tenéis que adivinar qué va a responder la mayoría.', 'Solo puntúan los que estén en ella. Y los más rápidos, más.'] },
  musica: { t: 'Dale al play', g: ['Subid el volumen, que va a sonar una canción.', 'Elegid cuál es entre las cuatro opciones. Los más rápidos se llevan más puntos.'],
    s: ['Sube el volumen, que va a sonar una canción.', 'Elige cuál es. Cuanto antes la aciertes, más puntos.'] },
  ataque: { t: 'Al ataque', g: ['Se acabó la amistad. Es hora de atacar.', 'Responded a la pregunta. Los más rápidos en acertar podrán atacar.', 'Podéis robar 150 puntos, congelar a un rival o doblar vuestra próxima pregunta.'] },
  dibujo: { t: 'Pinta y adivina', g: ['Uno dibuja y los demás adivinan. Y os va a tocar a todos, por turnos.', 'Quien dibuja elige una palabra. Prohibido escribir letras.', 'Los demás, escribid qué es en el móvil. Puntúan todos los que acierten.', 'Y cuantos más lo adivinen, más gana quien dibuja.'] },
  patata: { t: 'Patata caliente', g: ['Patata caliente, pero con un globo que no deja de hincharse.', 'Si os llega, acertad una pregunta para pasarlo. Cada pase suma 50 puntos.', 'Quien lo tenga cuando explote, pierde 150.'],
    s: ['Este globo no deja de hincharse.', 'Acierta todas las que puedas antes de que explote. Son 50 puntos por acierto.'] },
  toques: { t: 'Dedos locos', g: ['Un reto de dedos. Tocad la pantalla tan rápido como podáis.', 'Tenéis 8 segundos.'], s: ['Un reto de dedos. Toca la pantalla tan rápido como puedas.', 'Tienes 8 segundos.'] },
  crono: { t: 'Reloj a ciegas', g: ['Os diré un tiempo, entre 7 y 30 segundos. Parad el cronómetro justo ahí.', 'Eso sí: a los dos segundos dejaréis de verlo.'], s: ['Te diré un tiempo, entre 7 y 30 segundos. Para el cronómetro justo ahí.', 'Eso sí: a los dos segundos dejarás de verlo.'] },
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
  'El código está ahí, bien grande. Más grande ya sería una valla publicitaria.',
  'Poned un nombre corto, que luego tengo que leerlo yo.',
  'Aprovechad para ir al baño. Luego no paro.',
  'Quien haya entrado ya, que ayude al de al lado. Y luego, que le gane.',
  'Id pensando la excusa por si perdéis.'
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
const VOTAD = 'Votad el tema de las preguntas en vuestro móvil. Gana el más votado.';
const INVITA = '¿Os atrevéis con mi concurso? Poned vuestro nombre y entrad, ¡que esto despega!';
const COMPLETO = '¡Estamos todos! Empezamos en unos segundos.';
const YA_SOMOS = (n, faltan) => faltan === 1 ? '¡Solo falta uno!' : faltan === 2 ? '¡Ya solo faltan dos!' : `¡Ya somos ${n}!`;
// nombre del archivo de voz de cada frase
function claveVoz(t) { let h = 2166136261; for (const c of t.normalize('NFC')) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
