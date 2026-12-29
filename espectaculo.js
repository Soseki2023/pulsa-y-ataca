/* Parte visual del juego: el plató de fondo, los efectos, los monstruitos de los jugadores y las cortinillas.
   La usan el móvil y la tele. Con «Efectos: bajos» el fondo se queda quieto y no hay confeti. */
const FX = { bajos: false };
{ let v = null; try { v = localStorage.getItem('pya_efectos'); } catch {} FX.bajos = v ? v === 'bajos' : matchMedia('(prefers-reduced-motion:reduce)').matches || /[?&]kiosko/.test(location.search); }
const marcaFx = () => document.documentElement.classList.toggle('bajos', FX.bajos); marcaFx();
function ponerEfectos(bajos) { FX.bajos = bajos; try { localStorage.setItem('pya_efectos', bajos ? 'bajos' : 'altos'); } catch {} marcaFx(); Plato.repinta(); }

/* --- monstruitos: un número de 0 a 479 decide color, cuerpo, cabeza y ojos --- */
const PIEL = ['#E4312B', '#1F5FD6', '#19A35B', '#8A3AD6', '#FF8A1F', '#E0357F', '#12A5B5', '#C6A300'], BICHOS = PIEL.length * 5 * 4 * 3;
const TINTE = ['#C4211B', '#1F5FD6', '#0F7A43', '#7A2BBF', '#B34F00', '#BF1D69', '#0A7583', '#776000'];      // el mismo color, más oscuro: fondo con letra blanca
function bicho(n, clase = '') {
  n = ((n | 0) % BICHOS + BICHOS) % BICHOS; const c = PIEL[n % 8], f = Math.floor(n / 8) % 5, a = Math.floor(n / 40) % 4, o = Math.floor(n / 160) + 1;
  const cuerpo = ['<rect x="-34" y="-72" width="68" height="72" rx="30"/>', '<ellipse cx="0" cy="-36" rx="39" ry="36"/>', '<rect x="-30" y="-80" width="60" height="80" rx="16"/>', '<path d="M0-84Q54-30 35-4Q0 8-35-4Q-54-30 0-84Z"/>', '<path d="M-36 0Q-44-40-26-62Q0-84 26-62Q44-40 36 0L22-9L8 0L-8-9L-22 0Z"/>'][f];
  const arriba = ['<path d="M-12-66Q-18-92-32-90M12-66Q18-92 32-90" fill="none"/><circle cx="-34" cy="-90" r="6"/><circle cx="34" cy="-90" r="6"/>', '<path d="M-8-62L-32-92L-35-50ZM8-62L32-92L35-50Z"/>', '<path d="M-15-66L-22-88M-5-68L-7-94M5-68L7-94M15-66L22-88" fill="none"/>', '<path d="M0-70Q-4-84 6-90" fill="none"/><path d="M6-90Q26-104 30-86Q16-78 6-90Z"/>'][a];
  const ojos = Array.from({ length: o }, (_, i) => { const x = (i - (o - 1) / 2) * 21, r = o === 1 ? 15 : 10; return `<circle cx="${x}" cy="-44" r="${r}" fill="#fff" stroke-width="3.5"/><circle class="pupila" cx="${x}" cy="-44" r="${r * .42}" fill="#17130F" stroke="none"/>`; }).join('');
  return `<svg class="bicho ${clase}" viewBox="-62 -112 124 122" aria-hidden="true" style="--ret:${-(n % 17) / 7}s"><ellipse cx="0" cy="2" rx="34" ry="6" opacity=".35"/><g class="salta"><g class="late" fill="${c}" stroke="#17130F" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${arriba}<g class="brazo bi"><path d="M-30-34H-50" stroke-width="12"/><path d="M-30-34H-50" stroke="${c}" stroke-width="5"/></g><g class="brazo bd"><path d="M30-34H50" stroke-width="12"/><path d="M30-34H50" stroke="${c}" stroke-width="5"/></g>${cuerpo}${ojos}<path class="b-normal" d="M-8-25Q0-15 8-25" fill="none" stroke-width="4"/><path class="b-feliz" d="M-12-26H12Q8-10 0-10Q-8-10-12-26Z" fill="#7B1E2B" stroke-width="4"/><path class="b-triste" d="M-8-15Q0-25 8-15" fill="none" stroke-width="4"/></g></g></svg>`;
}

/* --- plató --- */
const DECORADO = {                             // [arriba, abajo, color de los anillos]
  base: ['#160B33', '#4A1478', '#E4312B'], todos: ['#160B33', '#4A1478', '#E4312B'], pulsador: ['#2A0714', '#7A1230', '#FFC914'], parejas: ['#071A3D', '#17479E', '#35C3E8'], mayoria: ['#2B1204', '#8A3C08', '#FFC914'], opino: ['#2B1204', '#8A3C08', '#FFC914'],
  musica: ['#24062E', '#8A1470', '#35C3E8'], ataque: ['#23060C', '#74101E', '#FF8A1F'], duelo: ['#23060C', '#74101E', '#FF8A1F'], dibujo: ['#04262B', '#0B6A70', '#FFC914'], garabatos: ['#04262B', '#0B6A70', '#FFC914'], patata: ['#2E0F02', '#9A3A06', '#FF5A2B'],
  letra: ['#04262B', '#0B6A70', '#FF8A1F'], refranes: ['#06281A', '#0E6A42', '#FFC914'], frases: ['#2A0714', '#8A1470', '#FFC914'], frasesyo: ['#2A0714', '#8A1470', '#FFC914'],
  toques: ['#06281A', '#0E6A42', '#FFC914'], crono: ['#071A3D', '#17479E', '#FFC914'], semaforo: ['#06281A', '#0E6A42', '#E4312B'], final: ['#1C1030', '#6A1B7A', '#FFC914'], ruleta: ['#160B33', '#5A1890', '#FFC914'], ultima: ['#1C1030', '#6A1B7A', '#FFC914'], fin: ['#1C1030', '#6A1B7A', '#FFC914']
};
const Plato = (() => {
  const c = document.createElement('canvas'); c.id = 'fondo'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  const X = c.getContext('2d', { alpha: false }), PI = Math.PI; let W = 0, H = 0, esc = 'base', luz = 0, meta = 1, verde = 0, susto = 0, quieto = false, ult = 0, lentos = 0, vistos = 0, pedido = 0;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); let A = hex(DECORADO.base[0]), B = hex(DECORADO.base[1]);
  const rgb = (v, a = 1) => `rgba(${v.map(Math.round).join()},${a})`, azar = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  function medida() { const pie = innerWidth < innerHeight; W = c.width = Math.round(Math.min(960, Math.max(320, innerWidth) * (pie ? Math.min(1.75, devicePixelRatio || 1) : 1))); H = c.height = Math.round(W * innerHeight / Math.max(1, innerWidth)); repinta(); }
  function anillos(t, l, tono) {
    for (let k = 0; k < 6; k++) { const r = 170 + k * 92, n = 14 + k * 4; X.strokeStyle = k % 3 === 0 ? tono : k % 3 === 1 ? '#FFC914' : '#FF6A3D'; X.lineWidth = k % 2 ? 16 : 34;
      for (let i = 0; i < n; i++) { const a = PI + PI * (i + .5) / n, on = .5 + .5 * Math.sin(t * 2.6 - k * .9 + i * (k % 2 ? .5 : -.5)); X.globalAlpha = l * (.2 + .6 * on * on); X.beginPath(); X.arc(640, 470, r, a - PI / n * .38, a + PI / n * .38); X.stroke(); } }
    X.globalAlpha = 1;
  }
  function haz(x, a, l, col) { const L = 760, g = X.createLinearGradient(x, 20, x + Math.sin(a) * L, 20 + Math.cos(a) * L); g.addColorStop(0, col + 'BB'); g.addColorStop(1, col + '00'); X.fillStyle = g; X.globalAlpha = l; X.beginPath(); X.moveTo(x - 7, 24); X.lineTo(x + Math.sin(a - .085) * L, 20 + Math.cos(a - .085) * L); X.lineTo(x + Math.sin(a + .085) * L, 20 + Math.cos(a + .085) * L); X.lineTo(x + 7, 24); X.fill(); X.globalAlpha = 1; }
  function noche(t) {
    const s = susto, m = (a, b) => rgb(a.map((v, i) => v + (b[i] - v) * s)), suelo = H * (W < H ? .55 : .7); let g = X.createLinearGradient(0, 0, 0, suelo);
    g.addColorStop(0, m([11, 20, 64], [74, 10, 22])); g.addColorStop(1, m([38, 64, 143], [163, 32, 43])); X.fillStyle = g; X.fillRect(0, 0, W, suelo);
    X.globalAlpha = .08; X.fillStyle = '#fff'; const r = Math.max(34, W / 14); for (let x = 0; x < W; x += r) X.fillRect(x, 0, r * .38, suelo); X.globalAlpha = 1;
    const R = Math.min(W * .14, H * .13), vx = W * .19, vy = H * (W < H ? .21 : .26); X.save(); X.beginPath(); X.arc(vx, vy, R, 0, 7); X.fillStyle = '#0A1238'; X.fill(); X.clip();
    for (let i = 0; i < 12; i++) { X.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 1.6 + i)); X.fillStyle = '#fff'; X.fillRect(vx + (azar(i) * 2 - 1) * R, vy + (azar(i + 40) * 2 - 1) * R, 2, 2); } X.globalAlpha = 1;
    X.fillStyle = '#FFF3CF'; X.beginPath(); X.arc(vx + R * .25, vy - R * .1, R * .42, 0, 7); X.fill(); X.fillStyle = '#0A1238'; X.beginPath(); X.arc(vx + R * .06, vy - R * .2, R * .37, 0, 7); X.fill(); X.restore();
    X.strokeStyle = '#C98A4B'; X.lineWidth = R * .13; X.beginPath(); X.arc(vx, vy, R, 0, 7); X.stroke(); X.lineWidth *= .6; X.beginPath(); X.moveTo(vx - R, vy); X.lineTo(vx + R, vy); X.moveTo(vx, vy - R); X.lineTo(vx, vy + R); X.stroke();
    g = X.createLinearGradient(0, suelo, 0, H); g.addColorStop(0, m([58, 42, 94], [91, 26, 26])); g.addColorStop(1, '#120A22'); X.fillStyle = g; X.fillRect(0, suelo, W, H - suelo);
  }
  // De pie: el plató es un túnel de arcos altos que rodea la pantalla, con el suelo abajo del todo y el centro despejado para leer.
  function dePie(t, a, b, tono) {
    const hondo = b.map((v, i) => v * .3 + [12, 7, 24][i] * .5), suelo = H * .77, cx = W / 2;
    let g = X.createLinearGradient(0, 0, 0, suelo); g.addColorStop(0, rgb(a)); g.addColorStop(1, rgb(b)); X.fillStyle = g; X.fillRect(0, 0, W, suelo + 1);
    g = X.createLinearGradient(0, suelo, 0, H); g.addColorStop(0, rgb(b.map(v => v * .8))); g.addColorStop(1, rgb(hondo)); X.fillStyle = g; X.fillRect(0, suelo, W, H - suelo);
    X.strokeStyle = '#fff'; X.lineWidth = W / 400; X.globalAlpha = .08 * luz; for (let i = -7; i <= 7; i++) { X.beginPath(); X.moveTo(cx + i * W * .075, suelo); X.lineTo(cx + i * W * .2, H); X.stroke(); }
    for (let k = 3; k >= 0; k--) {
      const w = W * (.475 - .1 * k), y0 = H * (.02 + .055 * k), pie = H * (.89 - .04 * k), cy = y0 + w, pata = Math.max(0, pie - cy), arco = PI * w, total = 2 * pata + arco, n = 2 * Math.round(total / (W * (.12 - .017 * k)) / 2) + 1, paso = total / n, hueco = paso * .13;
      X.strokeStyle = k % 3 === 0 ? tono : k % 3 === 1 ? '#FFC914' : '#FF6A3D'; X.lineWidth = W * [.044, .017, .026, .011][k];
      for (let i = 0; i < n; i++) {
        const d = Math.abs(i - (n - 1) / 2), on = .5 + .5 * Math.sin(t * 2.4 + d * .42 - k * .9), s0 = i * paso + hueco, s1 = (i + 1) * paso - hueco; X.globalAlpha = luz * [.95, .6, .4, .28][k] * (.22 + .68 * on * on);
        X.beginPath();
        if (s0 < pata) { X.moveTo(cx - w, pie - s0); X.lineTo(cx - w, pie - Math.min(s1, pata)); }
        if (s1 > pata && s0 < pata + arco) X.arc(cx, cy, w, PI + Math.max(0, s0 - pata) / w, PI + Math.min(arco, s1 - pata) / w);
        if (s1 > pata + arco) { const q = v => cy + v - pata - arco; if (s0 >= pata + arco) X.moveTo(cx + w, q(s0)); X.lineTo(cx + w, q(s1)); }
        X.stroke();
      }
    }
    X.globalAlpha = 1; X.save(); X.globalCompositeOperation = 'lighter';
    [.2, .5, .8].forEach((x, i) => { const ang = Math.sin(t * .7 + i * 2.1) * .2 + (.5 - x) * .5, L = H * .8, px = W * x, py = -H * .02, col = ['#FFC914', '#5B8CFF', '#FF5A4D'][i], h = X.createLinearGradient(px, py, px + Math.sin(ang) * L, py + Math.cos(ang) * L); h.addColorStop(0, col + '88'); h.addColorStop(.6, col + '22'); h.addColorStop(1, col + '00'); X.fillStyle = h; X.globalAlpha = luz * .55; X.beginPath(); X.moveTo(px, py); X.lineTo(px + Math.sin(ang - .1) * L, py + Math.cos(ang - .1) * L); X.lineTo(px + Math.sin(ang + .1) * L, py + Math.cos(ang + .1) * L); X.fill(); });
    X.restore(); X.save(); X.translate(cx, H * .87); X.scale(1, .3); g = X.createRadialGradient(0, 0, 5, 0, 0, W * .6); g.addColorStop(0, `rgba(255,220,140,${.34 * luz})`); g.addColorStop(1, 'rgba(255,220,140,0)'); X.fillStyle = g; X.fillRect(-W, -W, 2 * W, 2 * W); X.restore();
  }
  function pinta(t) {
    if (esc === 'ronca') return noche(t);
    const D = DECORADO[esc] || DECORADO.base, mez = (v, w) => v.map((x, i) => x + (w[i] - x) * verde), a = mez(A, [6, 38, 28]), b = mez(B, [14, 96, 64]), k = W / 1280, y0 = Math.min(0, H * .66 - 470 * k), suelo = 470 * k + y0;
    if (W < H) return dePie(t, a, b, verde > .5 ? '#19C46B' : D[2]);
    let g = X.createLinearGradient(0, 0, 0, suelo); g.addColorStop(0, rgb(a)); g.addColorStop(1, rgb(b)); X.fillStyle = g; X.fillRect(0, 0, W, suelo + 1);
    X.save(); X.translate(W / 2, y0); X.scale(k, k); X.translate(-640, 0);
    X.save(); X.beginPath(); X.rect(-400, 0, 2080, 470); X.clip(); anillos(t, luz, verde > .5 ? '#19C46B' : D[2]); X.restore();
    X.save(); X.globalCompositeOperation = 'lighter'; [130, 330, 530, 750, 950, 1150].forEach((x, i) => haz(x, Math.sin(t * .9 + i * 1.3) * .42 + (640 - x) / 1500, luz * .5, ['#FFC914', '#FF5A4D', '#5B8CFF'][i % 3])); X.restore(); X.restore();
    g = X.createLinearGradient(0, suelo, 0, H); g.addColorStop(0, rgb(b)); g.addColorStop(.9, '#0C0718'); g.addColorStop(1, '#0C0718'); X.fillStyle = g; X.fillRect(0, suelo, W, H - suelo);
    X.strokeStyle = '#fff'; X.lineWidth = 1; X.globalAlpha = .07 * luz; for (let i = -9; i <= 9; i++) { X.beginPath(); X.moveTo(W / 2 + i * 62 * k, suelo); X.lineTo(W / 2 + i * 230 * k, suelo + 250 * k); X.stroke(); } X.globalAlpha = 1;
    g = X.createRadialGradient(W / 2, suelo, 5, W / 2, suelo, 420 * k); g.addColorStop(0, `rgba(255,220,120,${.28 * luz})`); g.addColorStop(1, 'rgba(255,220,120,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  }
  function paso(d) {
    const D = DECORADO[esc] || DECORADO.base, v = Math.min(1, d * 3.5), a = hex(D[0]), b = hex(D[1]); A = A.map((x, i) => x + (a[i] - x) * v); B = B.map((x, i) => x + (b[i] - x) * v);
    luz += (meta - luz) * Math.min(1, d * 5); if (verde > 0) verde = Math.max(0, verde - d * .28); if (susto > 0) susto = Math.max(0, susto - d * .3);
  }
  function bucle(t) {
    pedido = 0; if (quieto || document.hidden) return; const d = t - ult;
    if (d >= 30) { ult = t; const a = performance.now(); paso(Math.min(.1, d / 1000)); pinta(t / 1000); const tarda = performance.now() - a;
      if (++vistos > 300) vistos = lentos = 0; if (tarda > 24 || d > 80 && d < 500) lentos++; if (lentos > 120) { FX.bajos = true; marcaFx(); } }      // aparato justo: se quitan solos
    if (!FX.bajos) pedido = requestAnimationFrame(bucle); else fijo();
  }
  const fijo = () => { for (let i = 0; i < 30; i++) paso(.1); pinta(2); };
  function repinta() { if (!W) return; if (FX.bajos) fijo(); else if (!pedido) pedido = requestAnimationFrame(bucle); }
  addEventListener('resize', medida); document.addEventListener('visibilitychange', repinta); medida();
  return {
    repinta, escena(x) { x = x || 'base'; if (x === esc) return; esc = x; susto = 0; repinta(); },
    luz(v) { meta = v; repinta(); }, acierto() { verde = 1; meta = 1; repinta(); }, susto() { susto = 1; repinta(); },
    para(v) { quieto = v; if (!v) repinta(); }
  };
})();

/* --- efectos por encima de todo: confeti, ondas y objetos que vuelan --- */
const Efecto = (() => {
  const c = document.createElement('canvas'); c.id = 'efectos'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  const X = c.getContext('2d'); let P = [], ondas = [], ult = 0, vivo = false;
  function bucle(t) {
    const d = Math.min(.05, (t - ult) / 1000); ult = t; X.clearRect(0, 0, c.width, c.height);
    P = P.filter(p => p.y < c.height + 30 && p.v > 0); for (const p of P) { p.v -= d; if (p.espera > 0) { p.espera -= d; continue; } p.vy += 900 * p.e * d; p.vx *= 1 - .9 * d; p.x += p.vx * d; p.y += p.vy * d; p.g += p.vg * d; X.save(); X.translate(p.x, p.y); X.rotate(p.g); X.scale(1, Math.cos(p.g * 2)); X.fillStyle = p.c; X.fillRect(-p.t, -p.t * .6, p.t * 2, p.t * 1.2); X.restore(); }
    ondas = ondas.filter(o => (o.t += d) < o.d); for (const o of ondas) { const k = o.t / o.d; if (k < 0) continue; X.globalAlpha = 1 - k; X.strokeStyle = o.c; X.lineWidth = 22 * (1 - k) + 2; X.beginPath(); X.ellipse(o.x, o.y, o.r * (1 + 1.6 * k), o.r * (1 + 1.6 * k) * .8, 0, 0, 7); X.stroke(); X.globalAlpha = 1; }
    if (P.length || ondas.length) requestAnimationFrame(bucle); else { vivo = false; X.clearRect(0, 0, c.width, c.height); }
  }
  const arranca = () => { if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; } if (!vivo) { vivo = true; ult = performance.now(); requestAnimationFrame(bucle); } };
  return {
    confeti(n = 110) { if (FX.bajos) return; arranca(); const W = c.width, H = c.height, e = Math.max(.7, H / 900), col = [...PIEL.slice(0, 6), '#FFC914', '#fff']; for (let i = 0; i < n; i++) { const izq = i % 2; P.push({ x: izq ? -10 : W + 10, y: H * (.5 + Math.random() * .25), vx: (izq ? 1 : -1) * W * (.35 + Math.random() * 1.1), vy: -H * (.5 + Math.random() * .75), g: Math.random() * 6, vg: 3 + Math.random() * 8, c: col[i % 8], t: 4 + Math.random() * 4 * e, e, v: 5, espera: Math.random() * .25 }); } },
    onda(el) { if (FX.bajos || !el) return; arranca(); const r = el.getBoundingClientRect(); ['#FFC914', '#fff', '#FF6A3D'].forEach((x, i) => ondas.push({ x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2, c: x, t: -i * .1, d: .7 })); },
    vuela(texto, de, a) { if (FX.bajos || !de || !a) return; const p = de.getBoundingClientRect(), q = a.getBoundingClientRect(), s = document.createElement('span'); s.className = 'volador'; s[texto[0] === '<' ? 'innerHTML' : 'textContent'] = texto; document.body.append(s); const x0 = p.x + p.width * .8, y0 = p.y + p.height * .45, x1 = q.x + q.width / 2, y1 = q.y + q.height / 2;
      s.animate([{ transform: `translate(${x0}px,${y0}px) translate(-50%,-50%) scale(1.9)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 90}px) translate(-50%,-50%) scale(1.5) rotate(200deg)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px) translate(-50%,-50%) scale(.8) rotate(360deg)`, opacity: .9 }], { duration: 520, easing: 'ease-in-out' }).onfinish = () => s.remove(); },
    tiembla(el = document.getElementById('app') || document.getElementById('t')) { if (!FX.bajos) el?.animate([0, -9, 8, -6, 5, -2, 0].map(x => ({ transform: `translate(${x}px,${x * .5}px)` })), { duration: 380 }); },
    destello(color = '#fff') { if (FX.bajos) return; const d = document.createElement('div'); d.className = 'destello'; d.style.background = color; document.body.append(d); d.animate([{ opacity: .65 }, { opacity: 0 }], { duration: 260 }).onfinish = () => d.remove(); }
  };
})();
window.Plato = Plato;
// Cortinilla con el nombre de la prueba. Dura lo mismo que TELON en juego.js.
function telon(titulo, falta = 1700) {
  document.getElementById('telon')?.remove(); if (falta < 500) return;
  const d = document.createElement('div'); d.id = 'telon'; let i = 0;
  d.innerHTML = `<i></i><i></i><i></i><i></i><div class="rayos"></div><h1 style="font-size:min(17vh,${Math.min(21, 112 / Math.max(...titulo.split(' ').map(p => p.length)))}vw)">${titulo.split(' ').map(p => `<span class="pal">${[...p].map(x => `<span style="--i:${i++}">${esc(x)}</span>`).join('')}</span>`).join(' ')}</h1>${presentador('135 0 415 1000')}`;
  document.body.append(d); setTimeout(() => d.classList.add('fuera'), falta - 320); setTimeout(() => d.remove(), falta + 60);
}
// Cuenta un número de a hasta b dentro de un elemento.
function cuenta(el, a, b, ms = 900, pon = x => x) { if (!el) return; if (FX.bajos || a === b) { el.textContent = pon(b); return; } const t0 = performance.now(); (function f(t) { const k = Math.max(0, Math.min(1, (t - t0) / ms)), v = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3))); el.textContent = pon(v); if (k < 1 && el.isConnected) requestAnimationFrame(f); })(t0); }
// Podio: el tercero, el segundo y el primero van saliendo. l: [{ nombre, pts, puesto, bichos }]
const podioHTML = l => { const t = l.slice(0, 3), o = [t[1], t[0], t[2]]; return `<div class="podium">${o.map((x, i) => x ? `<div class="p${x.puesto} lugar${i}"><div class="arriba">${x.puesto === 1 ? '<span class="copa">🏆</span>' : ''}${(x.bichos || x.b || []).slice(0, 3).map(b => bicho(b, 'feliz')).join('')}</div><div class="caja"><b class="num">${x.puesto}</b><span>${esc(x.nombre)}</span><small class="num">${x.pts}</small></div></div>` : '').join('')}</div>`; };
// Clasificación animada: cada fila sale de donde estaba antes de la prueba y se mueve a su puesto nuevo mientras suben los puntos.
// Las filas llevan data-antes (puntos de antes) y dentro [data-pts] con los de ahora.
function carrera(caja) {
  const f = [...caja.children]; if (FX.bajos || f.length < 2 && !f[0]) return;
  const antes = [...f].sort((a, b) => b.dataset.antes - a.dataset.antes), sitio = f.map(x => x.getBoundingClientRect());
  f.forEach((x, i) => {
    const d = sitio[antes.indexOf(x)], n = x.querySelector('[data-pts]'), dx = d.x - sitio[i].x, dy = d.y - sitio[i].y, sube = antes.indexOf(x) > i;
    if (dx || dy) { x.style.position = 'relative'; x.style.zIndex = sube ? 2 : 1; x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx}px,${dy}px)`, offset: .35 }, { transform: `translate(${dx * .4}px,${dy * .4}px) scale(${sube ? 1.05 : .97})`, offset: .7 }, { transform: 'none' }], { duration: 2300, easing: 'ease-in-out' }); }
    if (n) { n.textContent = x.dataset.antes; setTimeout(() => n.isConnected && cuenta(n, +x.dataset.antes, +n.dataset.pts, 1300), 800); }
  });
}
