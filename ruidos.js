/* Sonidos de Don Ronquido, hechos con código, salvo la gallina, que es la voz del presentador muy aguda (sonidos/gallina.mp3). Suenan en el móvil de cada jugador. */
const RUIDOS = (() => {
  let salida, t0, azar, gallo = null;
  const sal = v => { const g = ac.createGain(), c = ac.createDynamicsCompressor(); g.gain.value = v; g.connect(c); c.connect(ac.destination); return g; };
  const curva = (p, t, d, v, sube = .005) => { p.setValueAtTime(.0001, t); p.exponentialRampToValueAtTime(v, t + sube); p.exponentialRampToValueAtTime(.0001, t + d); };
  // tono: frecuencia, inicio, duración, volumen, forma de onda, frecuencia final, filtro
  const tono = (f, t, d, v = .3, tipo = 'sine', f2 = f, corte = 0) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t0 + t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t0 + t + d);
    curva(g.gain, t0 + t, d, v); o.connect(g);
    if (corte) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; g.connect(q); q.connect(salida); } else g.connect(salida);
    o.start(t0 + t); o.stop(t0 + t + d + .05);
  };
  const soplo = (t, d, f, v = .3, tipo = 'bandpass', f2 = f, q = 1) => {
    if (!azar || azar.sampleRate !== ac.sampleRate) { azar = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const x = azar.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = azar; s.loop = true;
    b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t0 + t); if (f2 !== f) b.frequency.exponentialRampToValueAtTime(f2, t0 + t + d);
    curva(g.gain, t0 + t, d, v); s.connect(b); b.connect(g); g.connect(salida); s.start(t0 + t); s.stop(t0 + t + d + .05);
  };
  const L = {
    cuchara() { tono(2650, 0, .5, .3); tono(4300, 0, .3, .18); tono(2650, .13, .4, .18); },
    calcetin() { soplo(0, .26, 1500, 1.6, 'lowpass', 500); soplo(.16, .16, 900, .9, 'lowpass', 350); },
    libro() { soplo(0, .16, 2600, .3, 'bandpass', 1200); soplo(.12, .16, 2900, .3, 'bandpass', 1300); tono(190, .28, .16, .7, 'triangle', 90); soplo(.28, .08, 900, .5, 'lowpass'); },
    gafas() { tono(3100, 0, .06, .3, 'triangle'); tono(2500, .1, .08, .3, 'triangle'); soplo(.1, .04, 4000, .3); },
    llaves() { [3300, 4700, 3900, 5400, 3600, 5000, 4200].forEach((f, i) => { tono(f, i * .06, .2, .16, 'triangle'); tono(f * 1.47, i * .06, .1, .08); }); },
    zapato() { [0, .2].forEach(t => { tono(240, t, .13, .8, 'triangle', 110); soplo(t, .05, 1500, .4); }); },
    jarron() { [820, 1310, 2140, 3050].forEach((f, i) => tono(f, 0, .7 - i * .13, .26 - i * .05)); tono(840, .16, .5, .16); },
    guitarra() { [165, 220, 294, 392, 494, 659].forEach((f, i) => { tono(f, i * .035, 1.2, .16, 'sawtooth', f, 1900); tono(f * 2, i * .035, .6, .06, 'triangle'); }); },
    corona() { [1318, 1661, 1976, 2637, 3322].forEach((f, i) => { tono(f, i * .07, .45, .18); tono(f * 2.01, i * .07, .2, .06); }); },
    campana() { [[620, .3], [1240, .22], [1488, .16], [1860, .14], [2480, .1], [3340, .06]].forEach(([f, v]) => tono(f, 0, 1.7, v)); soplo(0, .03, 3500, .4); },
    despertador() { for (let i = 0; i < 14; i++) { tono(i % 2 ? 2050 : 2480, i * .055, .05, .3, 'square', undefined, 6000); } tono(3100, 0, .8, .06, 'triangle'); },
    trompeta() { [[392, 0, .16], [523, .17, .16], [440, .34, .14], [659, .5, .55]].forEach(([f, t, d]) => { tono(f, t, d, .3, 'sawtooth', f, 2600); tono(f * 1.004, t, d, .2, 'sawtooth', f * 1.004, 3200); }); },
    tambor() { [[0, 1], [.2, .7], [.32, .7], [.46, 1]].forEach(([t, v]) => { tono(230, t, .3, .9 * v, 'triangle', 85); soplo(t, .09, 1100, .5 * v); }); },
    gallina() {
      if (gallo) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = gallo; g.gain.value = .55; s.connect(g); g.connect(salida); s.start(t0); return; }
      // si el archivo no ha llegado, una aproximación
      [[0, .09, 520, 760], [.16, .09, 540, 780], [.32, .09, 540, 800], [.48, .42, 620, 1250]].forEach(([t, d, a, b]) => { tono(a, t, d, .34, 'sawtooth', b, 2700); soplo(t, d * .6, 1900, .22, 'bandpass', 2600, 3); }); tono(1250, .8, .18, .24, 'sawtooth', 620, 2500); },
    zapatillas() { [0, .2].forEach((t, i) => tono(900 + i * 150, t, .13, .3, 'triangle', 1900 + i * 200)); },
    peluche() { tono(780, 0, .16, .3, 'square', 1350, 2400); tono(1300, .18, .2, .24, 'square', 700, 2200); },
    lupa() { [880, 1175, 1760].forEach((f, i) => tono(f, i * .09, .35, .26)); },
    nana() { [[784, 0], [659, .28], [587, .56], [523, .84]].forEach(([f, t]) => tono(f, t, .6, .26)); },
    salir() { [0, .11, .22].forEach((t, i) => { tono(300 + i * 60, t, .07, .4, 'triangle', 190); soplo(t, .04, 1700, .2); }); tono(784, .36, .16, .24); tono(1175, .48, .35, .26); },
    // El rugido lleva mucho grave medio para que se oiga también en un altavoz de móvil.
    rugido() {
      const d = 1.9, w = ac.createWaveShaper(), g = ac.createGain(), q = ac.createBiquadFilter(), c = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 256 - 1; c[i] = Math.tanh(3.2 * x); }
      w.curve = c; q.type = 'lowpass'; q.frequency.setValueAtTime(500, t0); q.frequency.linearRampToValueAtTime(2100, t0 + .35); q.frequency.linearRampToValueAtTime(420, t0 + d);
      g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.95, t0 + .18); g.gain.setValueAtTime(.95, t0 + 1.1); g.gain.linearRampToValueAtTime(.0001, t0 + d);
      const vib = ac.createOscillator(), cuanto = ac.createGain(); vib.type = 'sawtooth'; vib.frequency.setValueAtTime(34, t0); vib.frequency.linearRampToValueAtTime(19, t0 + d); cuanto.gain.value = 38; vib.connect(cuanto);
      [118, 177, 239].forEach((f, i) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .8, t0); o.frequency.linearRampToValueAtTime(f * 1.35, t0 + .3); o.frequency.linearRampToValueAtTime(f * .62, t0 + d); cuanto.connect(o.frequency); v.gain.value = .5 - i * .1; o.connect(v); v.connect(w); o.start(t0); o.stop(t0 + d); });
      vib.start(t0); vib.stop(t0 + d); w.connect(q); q.connect(g); g.connect(salida); soplo(0, d, 500, .35, 'bandpass', 900, .8);
    }
  };
  const ORDEN = ['cuchara', 'calcetin', 'libro', 'gafas', 'llaves', 'zapato', 'jarron', 'guitarra', 'corona', 'campana', 'despertador', 'trompeta', 'tambor', 'gallina', 'zapatillas', 'peluche', 'lupa', 'nana'];      // el mismo orden que OBJETOS
  const carga = async () => { if (gallo || !ac) return; try { gallo = await ac.decodeAudioData(await (await fetch('sonidos/gallina.mp3')).arrayBuffer()); } catch {} };
  // Para las animaciones de las preguntas: programa los sonidos de una vuelta y devuelve la salida, para poder cortarla.
  const escena = (fn, en = 0, v = 1.7) => { salida = sal(v); t0 = ac.currentTime + .03 + en; fn({ tono, soplo, L }); return salida; };
  return { nombres: Object.keys(L), carga, escena, suena(x, dentro = 0) { if (!ac) return; salida = sal(x === 'rugido' ? .8 : 1.9); t0 = ac.currentTime + .02 + dentro; (L[x] || L[ORDEN[x]])?.(); } };
})();
