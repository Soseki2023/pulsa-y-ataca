/* Textos del modo canalla que salen escritos en el móvil y en la tele: cartas, objetos de Don Ronquido, rótulos y pullas. */
const CARTAS_CANALLA = ['POLLA', 'COÑO', 'TETAS', 'CULO', 'CONSOLADOR', 'CONDÓN', 'PEDO', 'MIERDA', 'PAJA', 'CHOCHO', 'COJONES', 'TANGA', 'ORGÍA', 'CIPOTE', 'NABO', 'FOLLETEO', 'LADILLAS', 'LUBRICANTE', 'ESPOSAS', 'PEZÓN', 'ALMORRANA', 'GATILLAZO', 'MAMADA', 'CUERNOS', 'OJETE', 'RABO', 'PICHA', 'CAGALERA', 'BOLAS CHINAS', 'EMPALMADO'];
const OBJETOS_CANALLA = [['🥄', 'Una cuchara chupada por este cerdo'], ['🧦', 'Un calcetín tieso de pajas'], ['📕', 'Un Kamasutra con las hojas pegadas'], ['👓', 'Unas gafas de mirón'], ['⛓️', 'Unas esposas de follar'], ['👞', 'Un zapato que huele a ojete'], ['🏺', 'Un jarrón lleno de condones'], ['🎸', 'La guitarra de ligar, sin éxito'], ['👑', 'Una corona de rey de las pajas'], ['🔔', 'La campana de los orgasmos'], ['🔋', 'Un consolador a toda hostia'], ['🎺', 'Una trompeta que suena a pedo'], ['🥁', 'Un tambor para tocar los cojones'], ['🐔', 'Una gallina con muy mala hostia'],
  ['👟', 'Zapatillas de amante: 3 menos de ruido'], ['🧸', 'Peluche: te salva el culo una vez'], ['🔍', 'Lupa: ves cuánto aguanta el cabrón'], ['💤', 'El peluche lo ha dormido otra vez, joder']];
const ROTULOS_CANALLA = {
  '¡Bien!': '¡De puta madre!', '¡Fallaste!': '¡La has cagado!', 'En minoría': 'Más solo que la una, cabrón', 'Yo no diría eso': 'Ni de coña', 'Solución': 'Ni puta idea, ¿eh?', 'Bloqueado': 'Te jodes', 'Ya has fallado esta': 'Ya la has cagado aquí', 'Ahora es el rebote de los demás.': 'Ahora mira cómo lo hacen los demás, capullo.', 'Estás dentro': 'Ya estás dentro. Sin segundas, cerdo',
  '¡Te atacan!': '¡Te están dando por culo!', 'Te has librado': 'Te has librado, mamón', '¡Atacas tú!': '¡Jode a alguien!', 'Ataque lanzado': 'Hostia repartida', 'Esta vez no.': 'Esta vez no, pringado.', '¡Quemado!': '¡A tomar por culo el globo!', 'No tienes el globo': 'El marrón lo tiene otro', '¡Tienes el globo!': '¡Te comes el marrón!', 'Te ha explotado el globo.': 'Te ha explotado en todos los morros.', 'No te ha tocado': 'Qué puta suerte tienes',
  '¡Completado!': '¡Acabaste, joder!', 'Espera a los demás.': 'Espera a esos inútiles.', '¡Se ha despertado!': '¡Se ha despertado el muy cabrón!', '¡A salvo!': '¡Has salvado el culo!', 'Saco perdido': 'Saco a la mierda', 'Saco vacío': 'Ni una puta cosa', 'La próxima, coge algo.': 'La próxima, coge algo, cagueta.', '¡Chist! Coge algo sin despertarlo.': '¡Chist! Manga algo sin despertar a este cabrón.',
  '¡Te toca dibujar!': '¡Te toca pintar guarradas!', 'Elige una palabra. Que no la vean.': 'Elige una guarrada. Que no la vean, coño.', 'Prepárate para escribir qué es.': 'Prepárate para adivinar esa mierda.', 'Lo han adivinado.': 'Lo han pillado, y mira que pintas mal.', 'Nadie lo ha adivinado.': 'Ni Dios lo ha entendido. Menuda mierda de dibujo.', 'Se acabó el tiempo.': 'Se acabó, tortuga.',
  '¡Te toca la ruleta!': '¡Te toca, a ver si te jodes!', 'Girando…': 'Girando, me cago en todo…', 'Cruza los dedos.': 'Aprieta el culo.', '¡Premio!': '¡Premio, cabrón!', '¡Castigo!': '¡Por el culo!', 'Clasificación': 'Quién la tiene más larga', 'Llevas': 'Llevas la mierda de', 'Fuera': 'A la puta calle', 'Esta vez no puntúas.': 'Cero patatero, por gilipollas.',
  '¡En rojo no!': '¡En rojo no, gilipollas!', 'Quedas fuera de este reto.': 'A tomar viento de este reto.', 'Tu tiempo de reacción.': 'Eso has tardado, abuelo.', '¡Habéis ganado!': '¡Habéis ganado, cabrones!', '¡Has ganado!': '¡Has ganado, hijo de fruta!', 'Fin de la partida': 'Se acabó, panda de inútiles', '¡Nuevo récord!': '¡Récord, me cago en la leche!', 'Fin': 'A dormir la mona', 'Atento, que puede llegarte.': 'Atento, que te lo comes en nada.',
  'Quítale puntos al presentador.': 'Róbame a mí, si tienes huevos.', 'Han fallado. ¡Es tu oportunidad!': '¡La han cagado! ¡Ahora tú!', 'Nadie ha acertado': 'No ha acertado ni Dios', 'Nadie ha respondido': 'No ha contestado ni Cristo', 'Vaya, ninguno': 'Ni uno, joder'
};
let modoCanalla = false;
const LIMPIOS = OBJETOS.map(x => x.slice(0, 2));
function ponCanalla(si) {
  if (si === modoCanalla) return; modoCanalla = si;
  OBJETOS.forEach((o, i) => { [o[0], o[1]] = (si ? OBJETOS_CANALLA : LIMPIOS)[i]; });
}
function canallea(raiz) {
  if (!modoCanalla || !raiz) return; const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode, x = ROTULOS_CANALLA[n.data.trim()]; if (x) { n.data = x; if (x.length > 15) n.parentElement.classList.add('largo'); } }
}
new MutationObserver(l => { if (modoCanalla) l.forEach(x => canallea(x.target)); }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
// Pulla del presentador después de una respuesta: sale abajo, sin tocar la pantalla de la solución.
const quitaPulla = () => document.getElementById('pulla')?.remove();
function ponPulla(x) { quitaPulla(); if (!x) return; const d = document.createElement('div'); d.id = 'pulla'; d.setAttribute('role', 'status'); d.innerHTML = `${presentador('135 0 415 420')}<p>${esc(x)}</p>`; document.body.append(d); }
