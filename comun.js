/* Piezas que usan tanto la tele como los móviles. */
const frenazo = x => 1 - (1 - Math.max(0, Math.min(1, x))) ** 3;   // la ruleta frena poco a poco
function ruedaSVG(segs, angulo) {
  const n = segs.length, a = Math.PI / n, x = Math.sin(a) * 100, y = -Math.cos(a) * 100;
  return `<svg viewBox="-108 -114 216 222" class="ruleta" role="img" aria-label="Ruleta"><circle r="105" fill="#17130F"/><g id="rueda" transform="rotate(${angulo})">${segs.map((s, i) => `<g transform="rotate(${i * 360 / n})"><path d="M0 0L${-x} ${y}A100 100 0 0 1 ${x} ${y}Z" fill="${s.id === 'bancarrota' ? '#17130F' : s.b ? '#118A4E' : i % 3 === 1 ? '#E4312B' : '#A3201B'}" stroke="#17130F" stroke-width="2"/><text transform="translate(0 -93) rotate(90)" dominant-baseline="central" fill="#fff" font-size="${s.t.length > 11 ? 10 : s.t.length > 7 ? 11 : 14}" font-weight="800">${esc(s.t)}</text></g>`).join('')}</g><circle r="15" fill="#FFF8E1" stroke="#17130F" stroke-width="4"/><path d="M-9 -113H9L0 -98Z" fill="#FFF8E1" stroke="#17130F" stroke-width="3" stroke-linejoin="round"/></svg>`;
}

/* --- lienzo para la ronda de dibujo (coordenadas de 0 a 1000) --- */
const TINTAS = ['#17130F', '#E4312B', '#1F5FD6', '#118A4E', '#FF8A1F', '#8A5320', '#FFFFFF'];   // la última es la goma
const GROSORES = [10, 26, 70];
function Lienzo() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 800; c.className = 'lienzo';
  let trazos = [];
  const pinta = (t, desde) => {
    g.strokeStyle = g.fillStyle = TINTAS[t.c]; g.lineWidth = GROSORES[t.g] * .8; g.lineCap = g.lineJoin = 'round';
    const p = t.p, i0 = Math.max(0, desde - 2); g.beginPath(); g.moveTo(p[i0] * .8, p[i0 + 1] * .8);
    if (p.length === 2) g.lineTo(p[0] * .8 + .1, p[1] * .8);
    for (let i = i0 + 2; i < p.length; i += 2) g.lineTo(p[i] * .8, p[i + 1] * .8);
    g.stroke();
  };
  const fondo = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 800, 800); };
  fondo();
  return {
    canvas: c, get vacio() { return !trazos.length; },
    limpia() { trazos = []; fondo(); },
    // ['t', id, tinta, grosor, puntos] añade puntos a un trazo; ['u'] deshace; ['x'] borra todo
    aplica(e) {
      if (e[0] === 'x') return this.limpia();
      if (e[0] === 'u') { trazos.pop(); fondo(); return trazos.forEach(t => pinta(t, 0)); }
      let t = trazos.find(t => t.id === e[1]); if (!t) trazos.push(t = { id: e[1], c: e[2], g: e[3], p: [] });
      const d = t.p.length; t.p.push(...e[4]); pinta(t, d);
    }
  };
}

/* --- presentador: tronco, cabeza y brazos en los bolsillos de la imagen; el resto de brazos, las manos, los párpados y la boca van dibujados. Lo mueve presentador.js --- */
// Manos: la muñeca está en 0,0 y los dedos hacia arriba. Son la derecha del muñeco vista por la palma, con el pulgar a la derecha.
const MANO = (() => {
  const dedo = (d, w) => `<path d="${d}" stroke="#8C4A20" stroke-width="${w + 4.5}"/><path d="${d}" stroke="url(#piel)" stroke-width="${w}"/>`;
  const forma = d => `<path d="${d}" fill="url(#piel)" stroke="#8C4A20" stroke-width="2.4"/>`, raya = d => `<path d="${d}" stroke="#B4632F" stroke-width="2.4" opacity=".75"/>`;
  const luz = d => `<path d="${d}" stroke="#FFD0A0" stroke-width="3.5" opacity=".55"/>`, g = (n, x) => `<g class="m ${n}" fill="none" stroke-linecap="round" stroke-linejoin="round">${x}</g>`;
  const largos = dedo('M-22 -48Q-29 -64 -33 -80', 13) + dedo('M-8 -54Q-11 -78 -12 -98', 15) + dedo('M8 -55Q9 -80 11 -103', 15) + dedo('M22 -50Q27 -72 32 -92', 15);
  const palma = 'M-18 6C-19 -8 -31 -20 -31 -44C-31 -60 -18 -64 0 -64C20 -64 32 -60 32 -44C32 -24 20 -10 18 6Z', puno = 'M-19 6C-20 -6 -34 -16 -34 -38C-34 -58 -22 -65 0 -65C22 -65 34 -58 34 -38C34 -16 20 -6 19 6Z';
  const doblados = l => l.map(([x, y]) => dedo(`M${x} ${y}V${y + 21}`, 13)).join('');
  const pulgarFuera = dedo('M19 -20Q38 -28 47 -50', 16);
  return g('palma', pulgarFuera + largos + forma(palma) + raya('M-20 -36C-6 -28 8 -34 22 -44M-14 -20C0 -14 10 -22 16 -34') + luz('M-10 -76L-11 -94M11 -80L12 -98M27 -68L31 -86'))
    + g('dorso', pulgarFuera + largos + forma(palma) + raya('M-23 -53q3 -4 6 0M-11 -57q3 -4 7 0M5 -58q3 -4 7 0M19 -54q3 -4 6 0') + luz('M-22 -34C-18 -46 0 -48 12 -46'))
    + g('indice', dedo('M21 -50Q23 -78 25 -106', 16) + luz('M23 -82L25 -100') + forma(puno) + doblados([[-23, -52], [-8, -56], [7, -57]]) + dedo('M25 -20Q14 -34 -8 -30', 15))
    + g('pulgar', dedo('M22 -30Q42 -40 64 -40', 18) + luz('M44 -43L62 -44') + forma(puno) + doblados([[-24, -51], [-9, -55], [6, -55], [21, -51]]))
    + g('puno', forma(puno) + doblados([[-24, -51], [-9, -55], [6, -55], [21, -51]]) + dedo('M27 -18Q16 -28 -6 -24', 15))
    + g('nudillos', forma(puno) + raya('M-17 -62V-40M0 -64V-40M17 -62V-40') + luz('M-24 -34C-18 -30 10 -30 24 -34'))
    + g('canto', dedo('M-7 -22Q-9 -62 -3 -98', 17) + dedo('M4 -18Q3 -58 5 -92', 21) + luz('M7 -52L8 -86') + dedo('M12 -14Q18 -34 13 -58', 15) + forma('M-17 6C-18 -12 -17 -30 -8 -36C4 -40 17 -32 19 -16C20 -8 18 0 17 6Z'));
})();
const TINTES = '<defs><radialGradient id="piel" gradientUnits="userSpaceOnUse" cx="-12" cy="-66" r="92"><stop offset="0" stop-color="#F9BB84"/><stop offset=".55" stop-color="#E99A5C"/><stop offset="1" stop-color="#C97537"/></radialGradient></defs>';
// Manga de una pieza: presentador.js calcula su contorno en cada momento
const BRAZO = l => `<g class="br ${l}"><g class="man"><g class="lado">${MANO}</g>${l === 'de' ? '<path d="M-20 -3Q0 3 20 -3" fill="none" stroke="#1b1a1d" stroke-width="13"/><circle cy="-2" r="13" fill="#17161a" stroke="#8d8f96" stroke-width="3.5"/><path d="M0 -9V-2L5 1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' : ''}<path d="M-29 3Q0 -6 29 3L30 22H-30Z" fill="#F4F0EE" stroke="#8d8583" stroke-width="2" stroke-linejoin="round"/></g><path class="tela" fill="#191514" stroke="#080606" stroke-width="3" stroke-linejoin="round"/><path class="brillo" fill="none" stroke="#272120" stroke-width="30" stroke-linecap="round" opacity=".55"/><path class="brillo" fill="none" stroke="#352e2b" stroke-width="11" stroke-linecap="round" opacity=".5"/><path class="pliegue" fill="none" stroke="#070505" stroke-width="3.2" stroke-linecap="round" opacity=".85"/></g>`;
const presentador = (caja = '135 0 415 1000', vivo = true) => `<svg class="pres${vivo ? ' vivo' : ''}" viewBox="${caja}" role="img" aria-label="Presentador">
${vivo ? `${TINTES}<g class="todo"><image href="img/tronco.webp" x="156" y="257" width="391" height="737"/>
<image class="bol iz" href="img/brazoiz.webp" x="135" y="316" width="77" height="296"/><image class="bol de" href="img/brazode.webp" x="409" y="310" width="134" height="321"/>` : '<image href="img/cuerpo.webp" width="667" height="1000"/>'}
<g class="pcab"><image href="img/cabeza.webp" width="667" height="1000"/><g transform="scale(.651)">
<g class="parpado"><path d="M338 230C345 200 372 190 392 192C418 195 436 220 436 245C436 262 432 272 426 272L374 272C356 268 345 252 338 230Z" fill="#EFA062"/><path d="M344 262C356 226 408 226 426 268" fill="none" stroke="#17130F" stroke-width="6" stroke-linecap="round"/>
<path d="M519 266C525 238 550 222 575 223C605 224 630 248 638 274C634 290 622 302 606 303C575 303 540 298 519 284Z" fill="#EFA062"/><path d="M526 284C542 246 602 250 624 296" fill="none" stroke="#17130F" stroke-width="6" stroke-linecap="round"/></g>
<g class="boca" transform="translate(464 340) scale(1 0)"><path d="M-48 -5C-20 4 20 7 48 3C38 26 16 36 -4 34C-28 31 -44 16 -48 -5Z" fill="#4A1512"/><path d="M-38 -1C-14 5 16 8 40 5L36 11C12 13 -14 11 -34 6Z" fill="#fff"/><path d="M-22 27C-10 18 14 19 24 27C12 35 -10 35 -22 27Z" fill="#D2605A"/></g></g></g>${vivo ? `${BRAZO('iz')}${BRAZO('de')}</g>` : ''}</svg>`;
// Logo: la cara del presentador y «Buzz» con una V pintada a lo bruto encima de la B.
const logo = () => `<span class="logo" role="img" aria-label="Vuzz"><span class="lcara">${presentador('172 0 300 300', false).replace(' role="img" aria-label="Presentador"', ' aria-hidden="true"')}</span><span class="lpal" aria-hidden="true"><span class="lb">B<svg viewBox="0 0 100 100"><path d="M5 12C20 38 33 66 45 95C60 60 78 28 101 -4" fill="none" stroke="#17130F" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 12C20 38 33 66 45 95C60 60 78 28 101 -4" fill="none" stroke="#FF3B2B" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 17C20 38 30 58 38 78M59 60C70 40 80 22 95 3" fill="none" stroke="#FF8A7A" stroke-width="3" stroke-linecap="round"/><path d="M45 97V112M52 88V99" stroke="#FF3B2B" stroke-width="5" stroke-linecap="round"/></svg></span>uzz</span></span>`;
const presentadorSala = () => `<div class="charla">${presentador('95 -24 455 420')}<div class="globito"><p></p></div></div>`;
// Llegada del presentador: de pie sobre un pulsador gigante que vuela, con foco y estrellas.
const presentadorVuela = () => `<svg class="vuelo" viewBox="-60 -40 790 1330" role="img" aria-label="El presentador llega volando sobre un pulsador gigante">
<defs><radialGradient id="aura"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".85"/><stop offset=".35" stop-color="#FFB45C" stop-opacity=".42"/><stop offset=".7" stop-color="#E0489A" stop-opacity=".14"/><stop offset="1" stop-color="#E0489A" stop-opacity="0"/></radialGradient><radialGradient id="charco"><stop offset="0" stop-color="#FF9A3C" stop-opacity=".8"/><stop offset=".5" stop-color="#FF6A2B" stop-opacity=".28"/><stop offset="1" stop-color="#FF6A2B" stop-opacity="0"/></radialGradient></defs>
<ellipse class="aura" cx="335" cy="520" rx="560" ry="700" fill="url(#aura)"/><ellipse cx="336" cy="1240" rx="430" ry="120" fill="url(#charco)"/>
<g fill="#fff" stroke="#17130F" stroke-width="7" stroke-linejoin="round">${[[30, 330, 1], [640, 210, 1.3], [660, 700, .8], [-10, 760, 1.2]].map(([x, y, s]) => `<path class="chispa" d="M0 -38L10 -10L38 0L10 10L0 38L-10 10L-38 0L-10 -10Z" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}</g>
<g class="nave"><g class="fuego" stroke="#17130F" stroke-width="8" stroke-linejoin="round"><path d="M205 1130C190 1200 225 1230 235 1280C262 1235 290 1205 275 1130Z" fill="#FF8A1F"/><path d="M300 1140C285 1215 325 1240 337 1290C352 1240 390 1215 372 1140Z" fill="#FF8A1F"/><path d="M398 1130C383 1205 412 1235 438 1280C448 1230 483 1200 468 1130Z" fill="#FF8A1F"/></g>
<path d="M85 1050C85 1005 590 1005 590 1050V1100C590 1160 85 1160 85 1100Z" fill="#17130F"/><path d="M110 1092C200 1132 475 1132 565 1092" fill="none" stroke="#FFC917" stroke-width="12" stroke-dasharray="30 22"/>
<path d="M140 1040C140 930 535 930 535 1040C535 1085 140 1085 140 1040Z" fill="#E4312B" stroke="#17130F" stroke-width="10"/><path d="M185 1010C205 980 250 966 295 962" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" opacity=".7"/>
<svg x="0" y="-10" width="667" height="1000" overflow="visible">${presentador('0 0 667 1000')}</svg></g></svg>`;
const rotulo = t => t === 'Vuzz' ? logo() : esc(t);      // el nombre del juego siempre es el logo
const fichasLetra = l => `<div class="fichas-letra">${l.map((x, i) => `<b style="--i:${i}">${x}</b>`).join('')}</div>`;
const conPresentador = (n, saltar) => `<div class="escena${n.risa ? ' rie' : ''}" data-guasa="${n.risa ? 9 : n.guasa || 0}"><div class="habla"><h1>${rotulo(n.titulo)}</h1><div class="globito"><p></p></div><div class="puntos">${n.frases.map(() => '<i></i>').join('')}</div>${n.resumen ? `<dl class="resumen">${n.resumen.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}${saltar || ''}</div>${presentador()}</div>`;
// ms: tiempo desde que empezó la escena. tiempos: [inicio, fin de la voz] de cada frase.
// La voz puede empezar tarde (espera a que acabe un efecto o a que cargue): donde suena, manda ella y no el reloj.
function animaPresentador(ms, frases, tiempos, quieto, remates, chiste = false) {
  const g = document.querySelector('.globito'); if (!g || !tiempos) return;
  let i = 0; while (i < tiempos.length - 1 && ms >= tiempos[i + 1][0]) i++;
  if (g.dataset.i !== i + frases[i]) {
    g.dataset.i = i + frases[i]; g.firstChild.textContent = frases[i]; g.classList.remove('sale'); void g.offsetWidth; g.classList.add('sale');
    document.querySelectorAll('.puntos i').forEach((p, k) => p.classList.toggle('va', k <= i));
  }
  if (hablando && !sonando && ms >= tiempos[i][0]) ms = tiempos[i][0];
  // El remate de un chiste no se lee hasta que lo dice; antes hay un silencio
  const rem = remates?.[i], oculto = !!rem && ms < tiempos[i][0] + rem[1] - 60, p = g.firstChild;
  if (g.dataset.o !== i + '' + oculto) { g.dataset.o = i + '' + oculto; if (oculto) { p.textContent = frases[i].slice(0, rem[0]); const s = document.createElement('span'); s.style.visibility = 'hidden'; s.textContent = frases[i].slice(rem[0]); p.append(s); } else p.textContent = frases[i]; }
  const habla = !quieto && !(hablando && !sonando) && ms >= tiempos[i][0] && ms < tiempos[i][1] && !(rem && oculto && ms > tiempos[i][0] + rem[1] - 850);
  Gestos.habla(habla, frases[i], quieto, i, ms >= tiempos[i][1], chiste);
}

/* --- globo que se hincha (patata caliente) --- */
const globo = (ini, dur) => `<svg class="hincha" data-ini="${ini}" data-dur="${dur}" viewBox="0 0 200 260" role="img" aria-label="Globo hinchándose"><path d="M100 214C92 230 110 238 100 258" fill="none" stroke="#17130F" stroke-width="4" stroke-linecap="round"/><g class="gl"><path d="M100 206L88 222H112Z" fill="#B3201B" stroke="#17130F" stroke-width="5" stroke-linejoin="round"/><path d="M100 208C50 190 18 146 18 98C18 48 54 12 100 12C146 12 182 48 182 98C182 146 150 190 100 208Z" fill="#E4312B" stroke="#17130F" stroke-width="6"/><path d="M52 92C50 64 66 42 88 36" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".75"/><g fill="#17130F"><circle cx="78" cy="104" r="8"/><circle cx="124" cy="104" r="8"/><path class="gboca" d="M84 146C88 128 114 128 118 146Z"/></g></g></svg>`;
const reventon = '<svg class="pumba" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 4L118 56L160 20L148 72L198 72L154 104L190 146L138 136L136 192L100 148L66 194L62 138L10 150L46 106L2 76L52 72L38 22L82 56Z" fill="#FF8A1F" stroke="#17130F" stroke-width="6" stroke-linejoin="round"/><text x="100" y="112" text-anchor="middle" font-family="Titulo,Impact" font-size="27" fill="#17130F">¡Pum!</text></svg>';
function animaGlobos(ms) {
  document.querySelectorAll('.hincha').forEach(s => {
    const p = Math.max(0, Math.min(1, (ms - s.dataset.ini) / s.dataset.dur)), tiembla = p > .7 ? (p - .7) * 12 : 0, r = Math.sin(performance.now() / 28) * tiembla;
    const e = .3 + .7 * p + Math.sin(performance.now() / 260) * .015;
    s.querySelector('.gl').setAttribute('transform', `translate(100 214) rotate(${r}) scale(${e}) translate(-100 -214)`);
  });
}

/* --- la pregunta del pulsador se escribe al ritmo de la voz ---
   lee: { de: parte ya leída (0 a 1), ini: cuándo sigue la voz, dur: lo que dura entera, tope: dónde se cortó } */
const parteLeida = (ms, l) => Math.min(l.tope ?? 1, l.de + Math.max(0, ms - l.ini) / l.dur);
const textoLee = t => `<span class="lee"><span></span><i>${esc(t)}</i></span>`;      // el resto ocupa su sitio, pero no se ve
const letrasLeidas = (t, parte) => Math.max(parte > 0 ? 1 : 0, Math.floor(t.length * parte + 1e-6));
const cortar = (t, parte) => parte < 1 ? t.slice(0, letrasLeidas(t, parte)).trimEnd() + '…' : t;
function animaLee(ms, l) {                   // la pregunta y, en el rebote, también las respuestas
  if (l) document.querySelectorAll('.lee').forEach(x => {
    const t = x.dataset.t ||= x.textContent, k = String(letrasLeidas(t, parteLeida(ms, l))); if (x.dataset.k === k) return;
    x.dataset.k = k; x.firstChild.textContent = t.slice(0, k); x.lastChild.textContent = t.slice(k);
  });
}
const leidoPct = p => p < 100 ? `<span class="pct">Pregunta al ${p} %</span>` : '<span class="pct">Pregunta completa</span>';

/* --- sonido y voz, en la tele y en los móviles con el altavoz encendido --- */
let ac;
const nota = (f, t, d, tipo = 'square', v = .12) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d); };
const SON = { tension: Array.from({ length: 13 }, (_, i) => [i % 2 ? 98 : 110, i * .095, .07]), entra: [[660, 0, .1], [880, .08, .12]], ronda: [[392, 0, .15], [523, .13, .15], [659, .26, .15], [784, .39, .4]], bien: [[523, 0, .12], [659, .1, .12], [1047, .2, .35]], mal: [[196, 0, .25], [147, .2, .5]], pulsador: [[220, 0, .4], [233, 0, .4]], ataque: [[880, 0, .1], [440, .1, .1], [880, .2, .1], [440, .3, .3]], verde: [[988, 0, .3]], tic: [[1200, 0, .03]], pasa: [[520, 0, .06], [780, .06, .08]], gruñe: [[92, 0, .5], [70, .12, .6], [84, .3, .5]], pum: [[110, 0, .5], [70, .05, .7], [55, .1, .9]], final: [[523, 0, .2], [523, .2, .1], [523, .3, .1], [698, .4, .3], [880, .7, .3], [1047, 1, .8]] };
let finEfecto = 0;                          // cuándo acaba el último efecto, para no hablar encima
function sonar(n) {
  const s = /^simon(\d)(x?)$/.exec(n); if (s) return Simon.suena(+s[1], !!s[2]);
  if (!ac || !SON[n]) return; SON[n].forEach(a => nota(...a));
  if (!['tic', 'pasa', 'entra', 'tension'].includes(n)) finEfecto = Math.max(finEfecto, performance.now() + 1000 * Math.max(...SON[n].map(a => a[1] + a[2])));
}
// Voz: primero la grabada (masculina, igual en todos los aparatos). Lo que lleva nombres de jugadores no se
// puede grabar antes: lo dice la voz del aparato, masculina si la hay y, si no, en tono más grave.
let clip = null, turnoVoz = 0, hablando = false, sonando = false;      // hablando: desde que se pide una frase hasta que acaba de sonar
const cargadas = new Map();
function cargarVoz(k) {
  if (!cargadas.has(k)) {
    if (cargadas.size > 80) cargadas.delete(cargadas.keys().next().value);
    cargadas.set(k, fetch(`voz/${k}.mp3`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(e => { cargadas.delete(k); throw e; }));
  }
  return cargadas.get(k);
}
const prepararVoz = l => { if (ac) l.forEach(t => { const k = claveVoz(t); if (VOCES[k]) cargarVoz(k).catch(() => {}); }); };      // así no hay espera al empezar cada frase
const HOMBRE = /pablo|[aá]lvaro|jorge|diego|carlos|enrique|juan|\bmale\b|hombre|es-es-x-ee[df]/i;
async function decir(t, antes = () => 0, desde = 0) {      // desde: por dónde seguir leyendo, en milisegundos
  const mio = ++turnoVoz, fin = () => { if (mio === turnoVoz) hablando = sonando = false; };
  const sigue = () => clip ? ac.currentTime < clip.hasta : !!window.speechSynthesis?.speaking;
  hablando = !!t; sonando = false;
  if (t && sigue()) {                          // una frase nueva no corta la que está sonando: espera a que acabe
    if (ac && VOCES[claveVoz(t)]) cargarVoz(claveVoz(t)).catch(() => {});
    const tope = performance.now() + 9000; while (sigue() && performance.now() < tope) { await new Promise(r => setTimeout(r, 40)); if (mio !== turnoVoz) return; }
  }
  try { clip?.stop(); } catch {} clip = null; window.speechSynthesis?.cancel();
  if (!t) return;
  const k = claveVoz(t); if (ac && VOCES[k]) cargarVoz(k).catch(() => {});
  const calla = Math.max(antes(), Math.min(1900, finEfecto - performance.now()));   // primero, silencio
  if (calla > 0) { await new Promise(r => setTimeout(r, calla + 60)); if (mio !== turnoVoz) return; }
  if (ac && VOCES[k]) try {
    const b = await cargarVoz(k); if (mio !== turnoVoz) return;
    clip = ac.createBufferSource(); clip.buffer = b; clip.connect(ac.destination); clip.onended = fin; clip.hasta = ac.currentTime + b.duration - desde / 1000; clip.start(0, desde / 1000); sonando = true; return;
  } catch { if (mio !== turnoVoz) return; }
  if (!window.speechSynthesis) return fin();
  if (desde) t = t.slice(Math.floor(desde / 62));
  const u = new SpeechSynthesisUtterance(t), es = speechSynthesis.getVoices().filter(x => /^es/i.test(x.lang)), nac = es.filter(x => /es[-_]ES/i.test(x.lang));
  if (!speechSynthesis.getVoices().length) setTimeout(() => { if (mio === turnoVoz && !speechSynthesis.speaking) fin(); }, 1500);
  const h = nac.find(x => HOMBRE.test(x.name)) || es.find(x => HOMBRE.test(x.name)), v = h || nac[0] || es[0];
  u.onstart = () => { if (mio === turnoVoz) sonando = true; }; u.onend = u.onerror = fin; u.lang = v?.lang || 'es-ES'; if (v) u.voice = v; u.rate = 1.05; u.pitch = h ? 1 : .6; speechSynthesis.speak(u);
}

/* --- Don Ronquido --- */
// [dibujo, nombre, puntos, ruido]. Los que no dan puntos son especiales.
const OBJETOS = [['🥄', 'Una cuchara', 20, 1], ['🧦', 'Un calcetín', 10, 1], ['📕', 'Un libro', 30, 1], ['👓', 'Unas gafas', 30, 2], ['🔑', 'Un manojo de llaves', 40, 2], ['👞', 'Un zapato', 30, 2], ['🏺', 'Un jarrón', 50, 3], ['🎸', 'Una guitarra', 60, 3], ['👑', 'Una corona', 70, 3], ['🔔', 'Una campana', 60, 4], ['⏰', 'Un despertador', 70, 4], ['🎺', 'Una trompeta', 80, 4], ['🥁', 'Un tambor', 90, 5], ['🐔', 'Una gallina', 100, 6],
  ['👟', 'Zapatillas: 3 menos de ruido', 0, -3], ['🧸', 'Peluche: te salva una vez', 0, 0], ['🔍', 'Lupa: ves cuánto aguanta', 0, 0], ['💤', 'El peluche lo ha vuelto a dormir', 0, 0]];
const ZAPATILLAS = 14, PELUCHE = 15, LUPA = 16, NANA = 17;
const donRonquido = (despierto = false) => {
  const ojo = (x, y, r) => despierto ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + (260 - x) * .12}" cy="${y + 4}" r="${r * .36}" fill="#17130F"/>` : `<path d="M${x - r} ${y}C${x - r * .5} ${y + r * .8} ${x + r * .5} ${y + r * .8} ${x + r} ${y}" fill="none"/>`;
  const cuerpo = 'M70 368C62 262 96 208 150 176C164 116 210 96 260 96C310 96 356 116 370 176C424 208 458 262 450 368Z';
  return `<svg class="ronquido${despierto ? ' despierto' : ''}" viewBox="0 0 520 400" role="img" aria-label="${despierto ? 'Don Ronquido, despierto y enfadado' : 'Don Ronquido, dormido'}">
<defs><clipPath id="pijama"><path d="${cuerpo}"/></clipPath></defs>
<g stroke="#17130F" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">
<g class="panza"><path d="M206 106C196 66 170 52 142 56M314 106C324 66 350 52 378 56" fill="none"/><circle cx="136" cy="58" r="15" fill="#1F5FD6"/><circle cx="384" cy="58" r="15" fill="#1F5FD6"/>
<path d="${cuerpo}" fill="#FF7A66"/>
<g clip-path="url(#pijama)" stroke="none"><path d="M40 286C160 262 360 262 480 286V380H40Z" fill="#FFF8E1"/>${[104, 164, 224, 284, 344, 404].map(x => `<path d="M${x} 260H${x + 26}V380H${x}Z" fill="#1F5FD6"/>`).join('')}</g>
<path d="M76 281C170 262 350 262 444 281" fill="none"/><path d="${cuerpo}" fill="none"/><circle cx="260" cy="300" r="9" fill="#FFC914" stroke-width="5"/><circle cx="260" cy="340" r="9" fill="#FFC914" stroke-width="5"/></g>
<g class="cara">${ojo(192, 178, 24)}${ojo(260, 146, 26)}${ojo(328, 178, 24)}
${despierto ? '<path d="M196 226C230 212 290 212 324 226C320 262 200 262 196 226Z" fill="#7B1E2B"/><path d="M226 217V232H246V215M274 215V232H294V217" fill="#fff"/>' : '<ellipse cx="260" cy="232" rx="20" ry="13" fill="#7B1E2B"/><circle class="pompa" cx="302" cy="222" r="24" fill="#BFE6FF" fill-opacity=".85" stroke-width="5"/>'}</g>
<path d="M24 372H496" fill="none"/></g>
${despierto ? '' : '<g class="zetas" fill="#17130F" font-family="Titulo,Impact,sans-serif"><text x="404" y="150" font-size="40">Z</text><text x="436" y="112" font-size="54">Z</text><text x="484" y="128" font-size="34">Z</text></g>'}</svg>`;
};

/* --- cuántos vídeos y canciones propios hay en este aparato: lo apunta tele.html y se enseña al entrar --- */
const Medios = {
  lee() { try { return JSON.parse(localStorage.getItem('vuzz_cuenta')); } catch { return null; } },
  apunta(v, c) { try { localStorage.setItem('vuzz_cuenta', JSON.stringify({ v, c })); } catch {} },
  texto: ({ v, c }) => `${v} ${v === 1 ? 'vídeo' : 'vídeos'} y ${c} ${c === 1 ? 'canción' : 'canciones'}`
};
