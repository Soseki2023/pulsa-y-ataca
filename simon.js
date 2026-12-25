/* Simón: cuatro colores que suenan. Los usan la tele y los móviles. En el modo canalla, cada color es un ruido de alcoba en plan cómico: muelles, azote, gemido del presentador y cabecero contra la pared. */
const SIMON = { colores: ['#E4312B', '#1F6FEB', '#16A34A', '#F4B400'], dibujos: ['●', '▲', '■', '★'], canalla: ['🛏️', '🍑', '🥵', '🚪'], nombres: ['Rojo', 'Azul', 'Verde', 'Amarillo'] };
const Simon = (() => {
  let gemido = null;
  const nota = f => o => { o.tono(f, 0, .5, .4, 'triangle'); o.tono(f * 2, 0, .3, .12); o.tono(f * 1.005, 0, .45, .16, 'square', undefined, 1800); };
  const NOTAS = [262, 330, 392, 523].map(nota);
  const GUARRO = [
    o => [0, .2, .38].forEach((t, i) => { o.tono(620 + i * 40, t, .11, .3, 'sawtooth', 1150, 2600); o.tono(1500, t + .09, .09, .2, 'triangle', 980); o.soplo(t, .04, 2400, .2); }),
    o => { o.soplo(0, .035, 3200, 1.3, 'bandpass', 1400, .7); o.soplo(.005, .16, 1500, .9, 'lowpass', 300); o.tono(230, 0, .12, .8, 'triangle', 90); o.soplo(.1, .3, 1100, .16, 'bandpass', 700); },
    // si el archivo no ha llegado, una aproximación
    o => { o.tono(150, 0, .55, .4, 'sawtooth', 235, 900); o.tono(300, 0, .55, .16, 'sawtooth', 470, 1300); o.soplo(.05, .5, 900, .12); },
    o => [0, .17, .34].forEach((t, i) => { o.tono(150, t, .13, 1, 'triangle', 62); o.soplo(t, .05, 700, .7, 'lowpass'); o.soplo(t + .02, .05, 2600, .14); })
  ];
  return {
    async carga() { if (gemido || typeof ac === 'undefined' || !ac) return; try { gemido = await ac.decodeAudioData(await (await fetch('sonidos/gemido.mp3')).arrayBuffer()); } catch {} },
    suena(i, guarro) {
      if (typeof ac === 'undefined' || !ac) return;
      if (guarro && i === 2 && gemido) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = gemido; g.gain.value = 1; s.connect(g); g.connect(ac.destination); s.start(); return; }
      RUIDOS.escena((guarro ? GUARRO : NOTAS)[i], 0, 1.6);
    },
    // Qué color toca en el milisegundo t de la muestra, o -1
    luz(t, n) { const k = Math.floor((t - n.sal) / n.ritmo); return k >= 0 && k < n.sec.length && (t - n.sal) % n.ritmo < n.ritmo * .68 ? n.sec[k] : -1; },
    html: (guarro, boton) => `<div class="simon">${SIMON.colores.map((c, i) => `<${boton ? 'button' : 'div'} class="sim" data-s="${i}" style="--c:${c}" aria-label="${SIMON.nombres[i]}"><span>${(guarro ? SIMON.canalla : SIMON.dibujos)[i]}</span></${boton ? 'button' : 'div'}>`).join('')}</div>`,
    enciende(i) { document.querySelectorAll('.simon .sim').forEach((e, j) => e.classList.toggle('luz', i === j)); }
  };
})();
