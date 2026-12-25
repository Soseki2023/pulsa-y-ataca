/* Sonido de las animaciones de las preguntas, hecho con código. Todas las melodías son originales de este juego.
   Cada escena: [segundos de una vuelta, qué suena]. La vuelta dura lo mismo que la animación, para que el golpe caiga en su sitio. */
const SON_CLIP = (() => {
  const nota = (raiz, s) => raiz * 2 ** (s / 12);
  // Pequeña banda: 16 pasos por compás doble. mel y bajo: semitonos sobre la raíz («-» es silencio); bat: b bombo, c caja, h platillo.
  const banda = (o, dur, { raiz = 262, mel = '', bajo = '', bat = '', onda = 'square', v = .16, corte = 2600, largo = .9 }) => {
    const pasos = Math.max(mel.split(' ').length, bajo.split(' ').length, bat.length), p = dur / pasos;
    if (mel) mel.split(' ').forEach((n, i) => { if (n !== '-') { o.tono(nota(raiz, +n), i * p, p * largo, v, onda, undefined, corte); o.tono(nota(raiz, +n) * 1.005, i * p, p * largo, v * .5, 'triangle'); } });
    if (bajo) bajo.split(' ').forEach((n, i) => { if (n !== '-') o.tono(nota(raiz / 2, +n), i * p, p * 1.1, .34, 'triangle', undefined, 900); });
    [...bat].forEach((g, i) => { const t = i * p; if (g === 'b') o.tono(150, t, .16, .7, 'sine', 48); if (g === 'c') { o.soplo(t, .11, 1900, .5); o.tono(210, t, .07, .3, 'triangle', 130); } if (g === 'h') o.soplo(t, .04, 7500, .22, 'highpass'); });
  };
  // efectos sueltos
  const golpe = (o, t, v = .9) => { o.tono(170, t, .3, v, 'triangle', 55); o.soplo(t, .16, 700, v * .7, 'lowpass', 200); };
  const vuela = (o, t, d = .35, a = 500, b = 2400) => o.soplo(t, d, a, .5, 'bandpass', b, 2);
  const muelle = (o, t, d = .45) => { for (let i = 0; i < 6; i++) o.tono(260 + i * 70, t + i * d / 6, d / 5, .3, 'triangle', 420 + i * 90); };
  const pito = (o, t, d, a, b, v = .3) => o.tono(a, t, d, v, 'sine', b);                    // silbato de émbolo
  const triste = (o, t, k = 1) => [[0, 311], [.28, 294], [.56, 277], [.84, 262]].forEach(([d, f], i) => { o.tono(f, t + d * k, (i === 3 ? .7 : .26) * k, .26, 'sawtooth', i === 3 ? f * .9 : f, 1300); });
  const pedo = (o, t, d = .9, f = 95) => { const n = Math.round(d / .032); for (let i = 0; i < n; i++) { const q = i / n; o.tono(f * (1 + .35 * Math.sin(q * 9)) * (1 - .3 * q), t + i * .032, .034, .75, 'sawtooth', undefined, 520); } o.soplo(t, d, 320, .35, 'lowpass', 180); };
  const cristal = (o, t) => { [2100, 2900, 3700, 4600].forEach((f, i) => o.tono(f, t + i * .035, .35 - i * .05, .2)); o.soplo(t, .25, 5000, .5, 'highpass'); };
  const risa = (o, t, n = 6, f = 420, paso = .13) => { for (let i = 0; i < n; i++) { o.tono(f * (1 - i * .035), t + i * paso, paso * .7, .34, 'sawtooth', f * .72 * (1 - i * .035), 1700); o.soplo(t + i * paso, .05, 1500, .18); } };
  const grito = (o, t, d = .7, a = 420, b = 900) => { o.tono(a, t, d, .3, 'sawtooth', b, 1900); o.tono(a * 1.5, t, d, .14, 'square', b * 1.5, 2200); };
  const pasos = (o, t, n, p = .11) => { for (let i = 0; i < n; i++) { o.tono(230, t + i * p, .06, .5, 'triangle', 120); o.soplo(t + i * p, .03, 1500, .25); } };
  const aplauso = (o, t, d = 1, v = .3) => { for (let i = 0; i < d * 26; i++) o.soplo(t + Math.random() * d, .03, 1200 + Math.random() * 1800, v * (.5 + Math.random())); };
  const foto = (o, t) => { o.soplo(t, .03, 3500, .6); o.soplo(t + .07, .04, 2500, .5); };
  const gluglu = (o, t, n = 5) => { for (let i = 0; i < n; i++) o.tono(280 + 60 * (i % 3), t + i * .11, .09, .3, 'sine', 620); };
  const chof = (o, t) => { o.soplo(t, .35, 900, .9, 'lowpass', 250); o.tono(420, t, .12, .3, 'sine', 110); };
  const ronco = (o, t, d = 1.1) => { for (let i = 0; i < d / .045; i++) o.tono(82 + i * .8, t + i * .045, .04, .5, 'sawtooth', undefined, 420); };
  const brillo = (o, t) => [1318, 1661, 1976, 2637].forEach((f, i) => o.tono(f, t + i * .07, .35, .2));
  const M = (dur, c) => [dur, o => banda(o, dur, c)];

  return {
    /* las que ya había */
    hielo: [2.8, o => [0, .9, 1.8].forEach(t => { chof(o, t + 1); grito(o, t + 1.12, .3, 700, 1100); })],
    dab: [2.8, o => [0, 1.4].forEach(t => { vuela(o, t + .5, .2); golpe(o, t + .7, .7); o.tono(110, t + .7, .5, .4, 'sawtooth', 70, 500); })],
    planking: [4.8, o => { for (let i = 0; i < 4; i++) foto(o, i * 1.2 + .1); [.5, .62, .74, 2.9, 3.02, 3.14].forEach(t => o.tono(4200, t, .06, .12)); }],
    maniqui: [4, o => { for (let i = 0; i < 8; i++) o.tono(i % 2 ? 900 : 1300, i * .5, .05, .3, 'square', undefined, 3000); o.tono(131, 0, 3.9, .12, 'triangle'); }],
    botella: [2.4, o => { vuela(o, .25, .9, 400, 1500); o.tono(500, 2.02, .1, .6, 'triangle', 240); o.tono(480, 2.16, .07, .3, 'triangle', 260); brillo(o, 2.24); }],
    twerk: M(4.48, { raiz: 220, mel: '- - 0 - 3 - 0 - - - 5 - 3 - -2 -', bajo: '-12 - - -12 - - -9 - -12 - - -12 - -7 -5 -', bat: 'b-hcb-hcb-hcbhcc' }),
    moonwalk: M(5, { raiz: 185, mel: '- - 7 - - 5 - 3 - - 7 - 10 - 7 5', bajo: '0 - 0 3 - 0 - 5 0 - 0 3 - 7 5 3', bat: 'bhchbhchbhchbhcc', corte: 1900 }),
    conga: M(6.4, { raiz: 294, mel: '0 4 7 4 - 9 7 - 5 5 4 2 - 4 0 -', bajo: '0 - 0 - 5 - 7 - 0 - 0 - 7 - 0 -', bat: 'b-bcb-bcb-bcb-cc', onda: 'sawtooth' }),
    limbo: M(6.4, { raiz: 262, mel: '7 - 4 7 9 - 7 - 5 - 2 5 4 - 0 -', bajo: '0 - - 0 5 - - 5 7 - - 7 0 - 7 -', bat: 'bh-hcb-hbh-hcbhh', onda: 'triangle', v: .3 }),
    cobra: [2.6, o => { o.tono(900, .8, .12, .35, 'sine', 1900); o.soplo(.9, .06, 2600, .4); vuela(o, 1.05, .25); triste(o, 1.4, .8); }],
    tigre: [2.8, o => { grito(o, .5, .3, 300, 500); muelle(o, .75); pito(o, 1.2, .8, 1500, 380); golpe(o, 2.1, 1); cristal(o, 2.2); }],
    humo: [3, o => { o.soplo(1.2, .7, 900, .9, 'lowpass', 300); brillo(o, 1.45); [2, 2.15, 2.3].forEach(t => o.tono(4000, t, .06, .1)); }],
    sinpa: [2.6, o => { pasos(o, .45, 14, .09); grito(o, .9, .5, 260, 420); o.L.jarron && [1.9].forEach(t => cristal(o, t)); }],
    platano: [2.6, o => { pasos(o, .1, 6, .15); pito(o, 1, .55, 500, 1900); golpe(o, 1.75, 1); brillo(o, 1.95); }],
    tarta: [2.4, o => { vuela(o, .65, .7); chof(o, 1.42); triste(o, 1.55, .55); }],
    pedo: [3, o => { pedo(o, .85, 1.05); o.tono(620, 2.25, .22, .25, 'sawtooth', 380, 1500); o.tono(520, 2.5, .3, .25, 'sawtooth', 300, 1400); }],
    selfi: [4, o => { [.9, 2.4, 2.9].forEach(t => foto(o, t)); brillo(o, 3.05); }],
    gato: [2.8, o => { o.tono(520, .1, .5, .28, 'sawtooth', 860, 1800); o.tono(860, .6, .3, .22, 'sawtooth', 430, 1600); vuela(o, 1.3, .7, 2200, 700); cristal(o, 2.2); }],
    cucharita: [4.2, o => { ronco(o, .2, 1); o.tono(700, 1.5, .5, .2, 'sine', 380); ronco(o, 2.3, 1); o.tono(700, 3.6, .5, .2, 'sine', 380); }],
    velas: [6, o => { banda(o, 4.8, { raiz: 262, mel: '4 - 7 - 11 - 9 - 7 - 4 - 5 - - -', onda: 'sine', v: .28, largo: 1.6 }); [5, 5.12, 5.24, 5.6, 5.72].forEach(t => o.tono(4300, t, .06, .13)); }],
    resaca: [3.2, o => { for (let i = 0; i < 4; i++) { o.tono(70, i * .8, .16, .9, 'sine', 45); o.tono(64, i * .8 + .2, .14, .6, 'sine', 42); } o.tono(3300, 0, 3.1, .05); o.tono(170, 1.6, .9, .3, 'sawtooth', 110, 500); }],
    floss: M(4.48, { raiz: 247, mel: '0 - 0 7 - 5 3 - 0 - 0 10 - 7 5 -', bajo: '0 - - 0 - - 3 - 0 - - 0 - 5 3 -', bat: 'b-c-b-chb-c-bbch' }),
    robot: [4.8, o => { [0, .6, 1.2, 1.8, 2.4, 3, 3.6, 4.2].forEach((t, i) => { o.tono([300, 460, 240, 620][i % 4], t, .16, .28, 'square', [460, 240, 620, 300][i % 4], 1800); o.soplo(t + .17, .05, 3000, .3); }); banda(o, 4.8, { bat: 'b-h-c-h-b-h-c-hh' }); }],
    sillas: [6, o => { banda(o, 4, { raiz: 330, mel: '0 2 4 5 7 5 4 2 0 4 7 4 9 7 5 4', bajo: '0 - 7 - 0 - 7 - 0 - 7 - 5 - 7 -', bat: 'b-c-b-c-b-c-b-c-', onda: 'triangle', v: .3 }); golpe(o, 4.3, .9); grito(o, 4.35, .35, 500, 750); golpe(o, 4.7, .6); }],
    barbacoa: [4, o => { o.soplo(0, 3.9, 5200, .28, 'highpass'); for (let i = 0; i < 16; i++) o.soplo(Math.random() * 3.8, .03, 2500 + Math.random() * 2500, .5); vuela(o, 1.1, .4); o.soplo(1.75, .5, 3500, .6, 'highpass'); }],
    ola: [4.8, o => [0, 2.4].forEach(t => { o.soplo(t, 1.2, 500, .7, 'bandpass', 1500, .8); o.soplo(t + 1, 1.2, 1500, .5, 'bandpass', 500, .8); grito(o, t + .5, .9, 300, 480); })],
    harlem: [6, o => { banda(o, 3, { raiz: 147, mel: '0 - - 0 - - 3 -', bat: '--h---h-', v: .14 }); [0, 1, 2, 3, 4, 5].forEach(i => { const t = 3 + i * .5; o.tono(120, t, .3, .9, 'sine', 45); o.tono(147 * (i % 2 ? 1.2 : 1), t, .4, .3, 'sawtooth', undefined, 700); o.soplo(t + .25, .1, 1900, .5); }); }],
    /* las nuevas */
    ataud: M(4, { raiz: 220, mel: '0 - 3 7 - 7 8 7 5 - 2 5 - 3 2 -', bajo: '0 - 7 - 0 - 7 - 5 - 0 - 7 - 7 -', bat: 'b-cb-bc-b-cb-bcc', onda: 'sawtooth', corte: 2000 }),
    villano: [4.8, o => { banda(o, 3.6, { raiz: 147, mel: '0 - 1 - 0 - 6 - 5 - 1 - 0 - - -', bajo: '0 - - - 0 - - - 1 - - - 0 - - -', onda: 'sawtooth', corte: 1400 }); risa(o, 3.7, 7, 300, .14); }],
    susto: [4, o => { o.tono(98, .2, 1.7, .22, 'triangle', 130); o.soplo(2, 1.6, 900, 1, 'lowpass', 90); [[233, .4], [277, .4], [330, .4], [466, .3]].forEach(([f, v]) => o.tono(f, 2.02, 1.3, v, 'sawtooth', f, 2400)); }],
    saxo: M(4, { raiz: 233, mel: '0 3 5 - 5 3 5 7 - 10 7 5 3 - 0 -', bajo: '0 - 0 - 3 - 3 - 5 - 5 - 3 - 7 -', bat: 'bhchbhchbhchbhcc', onda: 'sawtooth', v: .2, corte: 1700, largo: 1.05 }),
    ducha: [4.8, o => { o.soplo(0, 4.7, 4200, .2, 'highpass'); [[0, 392], [.6, 440], [1.2, 523], [2, 494], [2.4, 620], [3.2, 440], [3.7, 392]].forEach(([t, f], i, l) => { const d = ((l[i + 1]?.[0] ?? 4.6) - t) * .92; o.tono(f * .96, t, d, .26, 'sawtooth', f * 1.03, 1300); o.tono(f * 1.93, t, d, .08, 'square', f * 2.05, 2200); }); }],
    mariscada: M(4, { raiz: 294, mel: '0 - 0 5 - 9 7 - 4 - 4 7 - 5 4 2', bajo: '0 0 - 0 5 5 - 5 4 4 - 4 7 7 - 7', bat: 'b-h-b-h-b-h-bhbh', v: .14 }),
    alocado: [3.2, o => { [0, .16, .34, .5, .7].forEach((t, i) => o.tono(230 + 40 * (i % 3), t, .1, .24, 'sawtooth', 200, 900)); grito(o, .95, .95, 330, 820); pasos(o, 1.05, 9, .09); golpe(o, 2.05, 1); cristal(o, 2.15); }],
    zoo: [5, o => { [[.2, 900, 1700], [.45, 1000, 1900], [.7, 900, 1500]].forEach(([t, a, b]) => o.tono(a, t, .16, .22, 'triangle', b)); o.tono(190, 1.4, .7, .4, 'sawtooth', 420, 1300); o.tono(420, 2.1, .5, .34, 'sawtooth', 230, 1200); [3.2, 3.36, 3.52, 3.68].forEach(t => o.tono(420, t, .11, .32, 'sawtooth', 640, 1500)); }],
    enlace: [3, o => { o.tono(1500, 1.02, .05, .5, 'square'); brillo(o, 1.35); [[1.6, 523], [1.8, 659], [2, 784], [2.2, 659], [2.4, 880]].forEach(([t, f]) => o.tono(f, t, .18, .24, 'square', undefined, 2500)); risa(o, 2.55, 3, 480); }],
    pianazo: [3, o => { [[0, 523], [.2, 587], [.4, 659], [.6, 587], [.8, 523]].forEach(([t, f]) => o.tono(f, t, .16, .24, 'triangle')); pito(o, 1.1, .5, 1700, 420); golpe(o, 1.62, 1); [65, 98, 139, 208, 294, 370, 466, 622].forEach(f => o.tono(f, 1.62, 1.1, .16, 'sawtooth', undefined, 1800)); }],
    zorro: [3, o => { pedo(o, .12, .6, 130); grito(o, 1.1, .7, 900, 1700); o.tono(300, 2.1, .2, .4, 'sawtooth', 220, 1400); o.tono(150, 2.36, .55, .5, 'sawtooth', 190, 700); }],
    malabares: [4, o => { banda(o, 4, { raiz: 330, mel: '0 - 4 0 7 - 4 - 5 - 9 5 4 - 2 -', bajo: '0 - 7 - 0 - 7 - 5 - 0 - 7 - 7 -', bat: 'b-c-b-c-b-c-b-c-', onda: 'triangle', v: .28 }); for (let i = 0; i < 8; i++) pito(o, i * .5 + .1, .14, 500, 900, .12); }],
    cinta: [3.2, o => { o.tono(95, 0, 3.1, .16, 'sawtooth', undefined, 500); pasos(o, 0, 11, .13); pito(o, 1.5, .6, 1500, 300); golpe(o, 2.2, 1); o.tono(170, 2.35, .6, .35, 'sawtooth', 110, 700); }],
    espagat: [4, o => { pito(o, .4, 1.9, 300, 1500, .25); for (let i = 0; i < 9; i++) o.soplo(2.35 + i * .03, .05, 3200 - i * 150, .7); grito(o, 2.75, 1, 700, 1500); }],
    colonia: [3, o => { [.7, .95, 1.15].forEach(t => o.soplo(t, .18, 5200, .7, 'highpass')); o.soplo(1.45, .12, 1200, .4); grito(o, 1.5, .25, 500, 350); golpe(o, 1.9, .9); golpe(o, 2.12, .8); }],
    tren: [3.4, o => { for (let i = 0; i < 26; i++) o.soplo(.15 + i * .12, .08, 700, .2 + .5 * Math.sin(Math.PI * Math.min(1, i / 25))); [349, 440, 523].forEach(f => { o.tono(f, .75, .35, .26, 'sawtooth', undefined, 2600); o.tono(f, 1.2, .8, .26, 'sawtooth', f * .92, 2600); }); muelle(o, 1.05, .3); }],
    cosquillas: [3.2, o => { risa(o, 0, 9, 620, .12); o.soplo(1.15, .25, 900, .3, 'bandpass', 1900); risa(o, 1.45, 12, 760, .11); }],
    maracas: [3.2, o => { for (let i = 0; i < 32; i++) o.soplo(i * .1, .05, 6500, i % 4 ? .25 : .6, 'highpass'); banda(o, 3.2, { raiz: 220, mel: '0 - 0 3 - 5 - 3 0 - -2 0 - 7 5 3', bajo: '0 - - 0 - - 7 - 5 - - 5 - - 7 -', v: .15 }); }],
    karaoke: [4.8, o => { banda(o, 4.8, { raiz: 220, bajo: '0 - 0 - 5 - 5 - 7 - 7 - 0 - 7 -', bat: 'b-c-b-c-b-c-b-cc' }); [[0, 440], [.3, 470], [.6, 400], [1.2, 560], [1.5, 520], [1.8, 600], [2.4, 380], [2.7, 640], [3.3, 470], [3.6, 330]].forEach(([t, f]) => { o.tono(f * .95, t, .26, .3, 'sawtooth', f * 1.06, 1500); }); [[4.1, 1800], [4.3, 2600]].forEach(([t, f]) => o.tono(f, t, .35, .12, 'sine', f * 1.2)); }],
    bodorrio: M(4.8, { raiz: 262, mel: '7 7 4 - 7 9 7 - 5 5 2 - 5 7 4 -', bajo: '0 - 7 - 0 - 7 - 7 - 2 - 7 - 0 -', bat: 'b-cbb-c-b-cbb-cc', onda: 'sawtooth', v: .15 }),
    desvelo: [4.8, o => { banda(o, 2.4, { raiz: 784, mel: '0 0 4 - 7 4 - -', onda: 'sine', v: .22 }); [2.5, 3.2, 3.9].forEach(t => { o.tono(620, t, .3, .3, 'sawtooth', 880, 1900); o.tono(880, t + .3, .3, .28, 'sawtooth', 560, 1800); }); }],
    caracol: M(9, { raiz: 196, mel: '0 - - - 3 - - - 2 - - - -2 - - -', bajo: '0 - - - - - - - -5 - - - - - - -', bat: 'b---c---b---c---', onda: 'triangle', v: .3, largo: 2.6 }),
    juicio: [3.2, o => { [.78, 2.38].forEach(t => { golpe(o, t, 1); golpe(o, t + .22, .7); }); for (let i = 0; i < 10; i++) o.tono(180 + 90 * Math.random(), 1.2 + i * .1, .09, .16, 'sawtooth', undefined, 800); }],
    decadas: [8, o => { banda(o, 2, { raiz: 262, mel: '0 4 7 9 10 9 7 4', bajo: '0 4 7 9 10 9 7 4', bat: 'b-c-b-c-' });
      const en = (t, c) => banda({ ...o, tono: (f, x, ...r) => o.tono(f, x + t, ...r), soplo: (x, ...r) => o.soplo(x + t, ...r) }, 2, c);
      en(2, { raiz: 220, mel: '- 0 - 3 - 5 - 7', bajo: '0 12 0 12 5 17 7 19', bat: 'bhbhbhbh' }); en(4, { raiz: 294, mel: '0 - 0 - 7 5 3 5', bajo: '0 0 0 0 -2 -2 3 3', bat: 'b-c-bbc-', onda: 'sawtooth' }); en(6, { raiz: 165, mel: '0 - - 3 - - 0 -', bajo: '0 - - 0 - - -2 -', bat: 'b--c--c-' }); }],
    vozarron: [3.2, o => { [[0, 82], [.4, 82], [.8, 98], [1.2, 73]].forEach(([t, f]) => { o.tono(f, t, .36, .7, 'sawtooth', f * .97, 700); o.tono(f * 2, t, .36, .3, 'square', undefined, 600); }); cristal(o, 1.85); o.tono(62, 2.2, .8, .7, 'sawtooth', 55, 600); }],
    arcoiris: [4.8, o => { [523, 659, 784, 988, 1175, 1568].forEach((f, i) => o.tono(f, i * .1, 1.6, .15, 'sine')); [[1.2, 330], [1.9, 360], [2.7, 420]].forEach(([t, f]) => { o.tono(f, t, .55, .3, 'sawtooth', f * 1.5, 1500); }); for (let i = 0; i < 7; i++) o.tono(520 - i * 22, 3.5 + i * .15, .1, .3, 'sawtooth', 400 - i * 20, 1500); }],
    domino: [4, o => { for (let i = 0; i < 7; i++) { o.tono(900 - i * 50, .7 + i * .16, .06, .55, 'triangle', 420); o.soplo(.7 + i * .16, .03, 2500, .3); } pito(o, 1.75, .5, 500, 1500, .25); golpe(o, 2.35, .7); chof(o, 2.75); triste(o, 3.05, .55); }],
    pesas: [4.8, o => { banda(o, 4.8, { raiz: 147, mel: '0 0 - 0 0 - 3 - 0 0 - 0 5 - 3 -', bajo: '0 - 0 - 0 - 0 - 0 - 0 - 3 - 5 -', bat: 'bhbhbhbhbhbhbhbb', onda: 'sawtooth', v: .13 }); [1, 3.4].forEach(t => o.tono(150, t, .5, .5, 'sawtooth', 210, 700)); }],
    nota: [3.6, o => { [262, 330, 392, 523, 659, 784].forEach((f, i) => o.tono(f, .2 + i * .27, .25, .24, 'triangle')); o.tono(1050, 1.85, .4, .26, 'sawtooth', 1450, 3000); o.soplo(2.25, .08, 1500, .5); pito(o, 2.35, .4, 1400, 350); golpe(o, 2.8, 1); }],
    temerario: [4, o => { [0, .25, .5, .75].forEach(t => o.soplo(t, .2, 900, .35)); vuela(o, .9, .9, 500, 2200); grito(o, 1.1, 1, 500, 1200); golpe(o, 2.45, 1); cristal(o, 2.55); aplauso(o, 2.9, .9, .3); }],
    forzudo: [4, o => { banda(o, 4, { raiz: 165, bajo: '0 - 0 - 5 - 5 - 7 - 7 - 0 - 7 -', bat: 'b-c-b-c-b-c-b-cc' }); [[0, 330], [.75, 392], [1.5, 494], [2.25, 440], [3, 330]].forEach(([t, f]) => { o.tono(f * .94, t, .7, .32, 'sawtooth', f * 1.06, 1500); o.tono(f * .47, t, .7, .24, 'sawtooth', f * .5, 800); }); }],
    dj: M(4, { raiz: 196, mel: '0 - 0 - 3 - 0 7 - 5 - 3 0 - 10 7', bajo: '0 - 0 - 0 - 0 - 3 - 3 - 5 - 7 -', bat: 'bhbhbhbhbhbhbhcc', onda: 'sawtooth', v: .15 }),
    elefante: [4.8, o => { o.tono(420, .4, .35, .4, 'sawtooth', 900, 2200); o.tono(900, .75, .7, .4, 'sawtooth', 520, 2000); [2, 2.8, 3.6].forEach(t => golpe(o, t, .8)); pito(o, 4.1, .4, 500, 1400); }],
    gatopiano: [4.8, o => { banda(o, 3.6, { raiz: 262, mel: '0 2 4 0 7 - 5 4 2 5 4 - 0 11 12 -', bajo: '0 - 7 - 0 - 7 - 7 - 7 - 0 - 0 -', onda: 'triangle', v: .34 }); o.tono(560, 3.8, .35, .28, 'sawtooth', 900, 1800); o.tono(900, 4.15, .35, .22, 'sawtooth', 460, 1600); }],
    gatito: [4, o => { [0, 1.3, 2.6].forEach((t, i) => { o.tono(900 + i * 90, t, .22, .26, 'triangle', 1500); o.tono(1500, t + .22, .3, .22, 'triangle', 980); }); for (let i = 0; i < 20; i++) o.tono(64, 3.1 + i * .04, .03, .5, 'sawtooth', undefined, 300); }],
    boli: [2, o => { [.36, .72, 1.08, 1.44].forEach(t => { o.tono(700, t, .06, .4, 'triangle', 300); chof(o, t + .03); }); }],
    bailones: M(4, { raiz: 330, mel: '0 - 4 - 7 - 4 0 5 - 9 - 7 - 2 -', bajo: '0 - 0 - 5 - 5 - 7 - 7 - 0 - 7 -', bat: 'b-c-b-c-b-c-bbcc', onda: 'sawtooth', v: .15 }),
    rodaje: [3.2, o => { golpe(o, 1.45, .5); o.soplo(1.5, .05, 3500, .9); pasos(o, 0, 28, .11); o.tono(95, 0, 3.1, .14, 'sawtooth', undefined, 500); }],
    camiones: [4, o => { for (let i = 0; i < 40; i++) o.tono(62 + 6 * (i % 2), i * .1, .1, .5, 'sawtooth', undefined, 420); [.6, 2.4].forEach(t => [277, 349].forEach(f => o.tono(f, t, .7, .26, 'sawtooth', undefined, 1500))); for (let i = 0; i < 4; i++) o.tono(1100, 1.4 + i * .24, .12, .2, 'square', undefined, 3000); }],
    cachas: [4, o => { [[0, 165], [.5, 196], [1, 220], [1.75, 208], [2.5, 196]].forEach(([t, f]) => o.tono(f, t, .5, .28, 'sawtooth', f, 1100)); banda(o, 4, { raiz: 165, bajo: '0 - - 0 3 - - 3 5 - - 5 3 - - -', bat: 'b--hc--hb--hc-hh' }); [3, 3.2, 3.4].forEach(t => brillo(o, t)); }],
    torpes: [4, o => { o.soplo(0, 1.2, 1500, .4, 'highpass'); grito(o, .2, .5, 500, 900); golpe(o, 1.6, 1); pito(o, 1.9, .6, 1600, 400); golpe(o, 2.5, .8); triste(o, 2.8, .8); }],
    silueta: M(3.2, { raiz: 208, mel: '0 - 3 0 - 6 - 3 0 - 3 8 - 6 3 -', bajo: '0 - - 0 - - 3 - 0 - - 0 - - 6 -', bat: 'b-hcb-hcb-hcbhhc', onda: 'sine', v: .32 }),
    flamenco: [4, o => { [0, 1, 2, 3].forEach((c, k) => [[0, 330], [.09, 415], [.18, 494], [.27, 330 * [1, 1.06, 1.19, 1.06][k]]].forEach(([t, f]) => o.tono(f, c + t, .5, .2, 'sawtooth', undefined, 1900))); for (let i = 0; i < 16; i++) if (i % 4 !== 1) o.soplo(i * .25, .04, 1500, i % 4 ? .5 : .9); }],
    jura: [4.8, o => { [[0, 392], [.3, 392], [.45, 523], [1, 392], [1.3, 523], [1.45, 659], [2.1, 523]].forEach(([t, f]) => o.tono(f, t, .28, .28, 'sawtooth', undefined, 2200)); for (let i = 0; i < 12; i++) o.soplo(2.6 + i * .08, .05, 2200, .3); risa(o, 3.8, 5, 560); }],
    celda: [4, o => { banda(o, 4, { raiz: 659, mel: '0 0 4 - 0 0 4 - 0 0 4 5 4 2 0 -', bat: 'b-c-b-c-b-c-b-c-', onda: 'square', v: .16 }); [.7, 2.2, 3.3].forEach(t => grito(o, t, .5, 380, 250)); }],
    tiburones: [4, o => { banda(o, 4, { raiz: 98, bajo: '0 - - - 3 - - - 0 - 3 - 0 3 0 3', bat: '' }); [.4, 1.5, 2.4, 3.2].forEach(t => gluglu(o, t, 4)); }],
    trofeo: [4, o => { [[0, 392], [.2, 392], [.4, 392], [.6, 523], [1, 466], [1.2, 523], [1.4, 659]].forEach(([t, f]) => { o.tono(f, t, t === 1.4 ? 1 : .18, .26, 'sawtooth', undefined, 2600); o.tono(f * 1.26, t, t === 1.4 ? 1 : .18, .16, 'sawtooth', undefined, 2600); }); aplauso(o, 1.6, 2.2, .3); }],
    tibufama: [4, o => { banda(o, 4, { raiz: 523, mel: '0 4 7 - 4 7 9 7 5 4 5 7 4 2 0 -', bat: 'b-c-b-c-b-c-b-cc', onda: 'square', v: .15 }); [0, 2].forEach(t => gluglu(o, t, 4)); aplauso(o, 2, 1.8, .22); }],
    contador: [4, o => { for (let i = 0; i < 60; i++) o.tono(1400 + i * 14, i * .055, .03, .22, 'square', undefined, 4000); brillo(o, 3.35); aplauso(o, 3.4, .5, .3); }],
    pareja: M(4, { raiz: 440, mel: '0 0 7 - 5 4 - 2 0 0 9 - 7 5 4 -', bajo: '0 - 0 - 5 - 5 - 0 - 0 - 7 - 7 -', bat: 'b-h-b-h-b-h-bbhh', v: .13 }),
    micro: [4, o => { o.tono(2600, .1, .5, .12, 'sine', 3100); [1, 1.5, 2.4].forEach(t => o.soplo(t, .05, 1200, .7)); o.soplo(3, .5, 1800, .4); }],
    llorica: [4.8, o => { [[0, 420], [.8, 480], [1.7, 540]].forEach(([t, f]) => o.tono(f, t, .7, .32, 'sawtooth', f * 1.5, 1500)); for (let i = 0; i < 12; i++) o.tono(560 - i * 16, 2.8 + i * .15, .1, .32, 'sawtooth', 430 - i * 14, 1500); }],
    obras: [3.2, o => { [.4, 1.2, 2, 2.8].forEach(t => { golpe(o, t, .7); o.tono(1800, t, .08, .3, 'triangle', 1200); }); for (let i = 0; i < 18; i++) o.tono(90, 1.35 + i * .03, .028, .55, 'sawtooth', undefined, 700); }],
    lapiz: [3.2, o => { for (let i = 0; i < 24; i++) if (i % 8 < 6) o.soplo(i * .13, .09, 3200 + 700 * (i % 2), .5); [1, 2.1].forEach(t => o.soplo(t, .25, 1800, .5, 'bandpass', 3500)); }],
    chica: M(6, { raiz: 262, mel: '4 - 7 - 9 - 7 - 5 - 4 - 2 - 0 -', bajo: '0 - 4 - 5 - 4 - 2 - 7 - 0 - - -', bat: 'h-hhh-hhh-hhh-hh', onda: 'sine', v: .26, largo: 1.4 }),
    jinete: [2.4, o => { for (let k = 0; k < 4; k++) [0, .13, .26].forEach((t, i) => { o.tono(i ? 420 : 300, k * .6 + t, .07, .6, 'triangle', 180); o.soplo(k * .6 + t, .03, 1300, .3); }); grito(o, 1.7, .5, 500, 900); }],
    turista: [4, o => { banda(o, 4, { raiz: 294, mel: '0 - 2 4 - 2 0 - 5 - 4 2 - 0 -1 -', bajo: '0 - 7 - 0 - 7 - 5 - 0 - 7 - 7 -', onda: 'triangle', v: .28 }); }],
    telas: M(4, { raiz: 247, mel: '0 - 3 - 7 - 5 - 3 - 5 - 0 - - -', bajo: '0 - 0 - 3 - 3 - 5 - 5 - 0 - 0 -', bat: 'b-h-c-h-b-h-c-hh', v: .15 }),
    rodeo: [3.2, o => { [0, .25, .5, .75, 1, 1.25].forEach(t => { o.tono(200, t, .1, .6, 'triangle', 90); o.soplo(t, .05, 900, .4); }); grito(o, 1.3, .8, 400, 1000); o.tono(140, .3, .6, .4, 'sawtooth', 100, 600); golpe(o, 2.4, 1); aplauso(o, 2.55, .55, .35); }],
    perro: [5, o => { for (let t = 0; t < 4.8; t += .2) o.soplo(t, .05, 800, .35, 'lowpass'); [.4, .7, 1.9, 2.2, 3.6].forEach(t => o.tono(520, t, .13, .5, 'sawtooth', 260, 1500)); grito(o, 1.1, .6, 420, 900); grito(o, 2.8, .8, 420, 1050); }],
    panda: [4, o => { o.tono(98, .2, 1.6, .2, 'triangle', 130); o.soplo(1.45, .35, 1200, .3, 'bandpass', 2600, 2); o.soplo(1.95, .22, 3200, 1, 'highpass'); golpe(o, 2, 1); grito(o, 2.05, .7, 300, 800); }],
    paelleras: M(4.8, { raiz: 196, mel: '0 - 3 - 2 - 0 - -2 - 0 - -5 - - -', bajo: '0 - - - -5 - - - -4 - - - -5 - - -', bat: 'b---c---b---c---', onda: 'triangle', v: .3 }),
    tono: [3, o => { for (let i = 0; i < 16; i++) o.tono([1320, 1760][i % 2], (i < 8 ? 0 : 1.4) + (i % 8) * .09, .08, .28, 'square', undefined, 4000); }]
  };
})();

/* Quién suena y cuándo: cada página dice si en ese aparato toca: 1 sí, 0 todavía no (habla el presentador), null nunca. */
let permisoClip = () => null;
const SonidoClip = (() => {
  let el = null, sale = [], sig = 0;
  const calla = () => { sale.forEach(g => { try { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, ac.currentTime, .03); setTimeout(() => g.disconnect(), 250); } catch {} }); sale = []; sig = 0; };
  setInterval(() => {
    const x = document.querySelector('.clip[data-son]'); if (x !== el) { calla(); el = x; }
    if (!x || typeof ac === 'undefined' || !ac || ac.state !== 'running' || permisoClip() !== 1) { if (sale.length) calla(); return; }
    const [vuelta, fn] = SON_CLIP[x.dataset.son] || []; if (!fn) return;
    // Al abrir el sonido, la animación vuelve a empezar: así los golpes suenan justo cuando se ven. Cada vuelta se programa un poco antes de que empiece.
    if (!sig) { sig = ac.currentTime + .05; x.getAnimations({ subtree: true }).forEach(a => { a.currentTime = 0; }); }
    if (sig - ac.currentTime < .25) { sale.push(RUIDOS.escena(fn, Math.max(0, sig - ac.currentTime))); if (sale.length > 3) sale.shift(); sig += vuelta; }
  }, 60);
  return { calla };
})();
