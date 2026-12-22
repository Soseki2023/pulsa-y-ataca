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
