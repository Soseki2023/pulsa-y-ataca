/* Mueve al presentador: brazos, manos, cabeza, cuerpo y boca. Cada brazo es [codo x, codo y, muñeca x, muñeca y, giro de la mano], medido desde el hombro:
   x positiva hacia fuera, y positiva hacia abajo, giro 0 con los dedos hacia arriba y positivo hacia fuera. m: qué mano se ve; c: cabeza; y: cuánto sube el cuerpo. */
const Gestos = (() => {
  const R = { i: [25, 126, 12, 236, 190], d: [26, 124, -30, 238, 205] };      // en los bolsillos
  const B = { fuera: [40, 116, 118, 62, 58], arriba: [58, 98, 128, 14, 34], bajo: [32, 122, 116, 92, 82], pecho: [34, 116, -52, 98, -62], jarras: [88, 92, 8, 172, 236] };
  const P = {
    bolsillos: { i: R.i, d: R.d, m: ['nudillos', 'nudillos'], c: 0 },
    abre: { i: B.fuera, d: B.fuera, m: ['palma', 'palma'], c: 3 },
    abreMas: { i: B.arriba, d: B.arriba, m: ['palma', 'palma'], c: -3, y: 6 },
    cuenta: { i: R.i, d: [46, 112, 82, 6, 4], m: ['nudillos', 'indice'], c: 5 },
    avisa: { i: [46, 112, 82, 6, 4], d: R.d, m: ['indice', 'nudillos'], c: -5 },
    senala: { i: R.i, d: [52, 100, 130, 40, 66], m: ['nudillos', 'indice'], c: 6 },
    explica: { i: B.pecho, d: B.fuera, m: ['dorso', 'palma'], c: 4 },
    explica2: { i: B.fuera, d: B.pecho, m: ['palma', 'dorso'], c: -4 },
    jarras: { i: B.jarras, d: B.jarras, m: ['nudillos', 'nudillos'], c: -4 },
    hombros: { i: B.bajo, d: B.bajo, m: ['palma', 'palma'], c: 11, y: 12 },
    pulgar: { i: R.i, d: [42, 116, 100, 58, 76], m: ['nudillos', 'pulgar'], c: 6 },
    piensa: { i: [34, 122, -74, 146, -84], d: [34, 112, -56, 16, -20], m: ['dorso', 'puno'], c: 8 },
    saluda: { i: R.i, d: [58, 98, 98, -8, 6], m: ['nudillos', 'palma'], c: 6, onda: 1 },
    aplaude: { i: [38, 114, -98, 112, -22], d: [38, 114, -98, 112, -22], m: ['canto', 'canto'], c: 3, palmas: 1 },
    rie: { i: [50, 108, -46, 158, -76], d: [50, 108, -46, 158, -76], m: ['dorso', 'dorso'], c: -8, risa: 1 },
    victoria: { i: [84, -6, 92, -112, 6], d: [84, -6, 92, -112, 6], m: ['puno', 'puno'], c: -4, y: 14, bota: 1 }
  };
  const HOMBRO = { i: [190, 350, -1], d: [482, 350, 1] };
  // Contorno de la manga: hombro, codo redondeado y puño, con el grosor de la chaqueta
  const n1 = x => x.toFixed(1);
  function manga(S, E, W) {
    const mez = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], A = mez(E, S, .5), C = mez(E, W, .5), q = [];
    for (let k = 0; k < 4; k++) q.push(mez(S, A, k / 4));
    for (let k = 0; k <= 8; k++) q.push(mez(mez(A, E, k / 8), mez(E, C, k / 8), k / 8));
    q.push(mez(C, W, .5), W);
    const L = [], D = [], M = [], F = []; let ang = 0;
    const cruz = (E[0] - S[0]) * (W[1] - E[1]) - (E[1] - S[1]) * (W[0] - E[0]), dentro = cruz > 0 ? 1 : -1;
    q.forEach((c, k) => {
      const a = q[Math.max(0, k - 1)], b = q[Math.min(q.length - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy) || 1, nx = -dy / h, ny = dx / h, g = k < 8 ? 37 - k * .1 : 36 - (k - 8) * .9;
      if (!k) ang = Math.atan2(dy, dx); L.push([c[0] + nx * g, c[1] + ny * g]); D.push([c[0] - nx * g, c[1] - ny * g]); if (k > 0 && k < q.length - 1) M.push([c[0] - nx * 9 * dentro, c[1] - ny * 9 * dentro]);
      if (k === 6 || k === 8 || k === 10) F.push(`M${n1(c[0] + nx * g * dentro)} ${n1(c[1] + ny * g * dentro)}Q${n1(c[0] + nx * 28 * dentro)} ${n1(c[1] + ny * 28 * dentro + 2)} ${n1(c[0] - nx * (k === 8 ? -10 : -20) * dentro)} ${n1(c[1] - ny * (k === 8 ? -10 : -20) * dentro)}`);
    });
    const li = l => l.map(x => n1(x[0]) + ' ' + n1(x[1])).join('L'), v = L[0];
    return ['M' + li(L) + 'L' + li(D.reverse()) + `A37 37 0 0 0 ${n1(v[0])} ${n1(v[1])}Z`, 'M' + li(M), F.join('')];
  }
  const HABLA = ['abre', 'explica', 'cuenta', 'explica2', 'abreMas', 'senala', 'avisa', 'hombros', 'jarras', 'piensa', 'pulgar'], CALLA = ['bolsillos', 'bolsillos', 'jarras', 'piensa'];
  // Algunas frases piden un gesto concreto
  const DICE = [[/dibuj|monigote|mi creador/i, 'jarras'], [/^¡?(hola|bienvenid|buenas noches)|bienvenida/i, 'saluda'], [/enhorabuena|muy bien|gana |aplauso|bravo|campe/i, 'aplaude'], [/empezamos|¡suerte|¡a jugar|¡vamos/i, 'victoria'], [/nadie sabe|ni idea|no lo sé|no tengo/i, 'hombros'], [/cuidado|ojo|atent/i, 'avisa'], [/móvil|pantalla|botón/i, 'senala']];
  const uno = l => l[Math.floor(Math.random() * l.length)];
  let voz = 0, frase = '', indice = 0, dicha = false, chiste = false, parado = false, antes = 0;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function elige(s, t, habla, risa) {
    if (s.fijo) { s.pose = s.fijo === 'fiesta' ? uno(['aplaude', 'aplaude', 'victoria', 'pulgar', 'rie']) : s.fijo; s.sig = t + 1700 + Math.random() * 1200; return; }
    if (risa) { s.pose = s.pose === 'rie' ? uno(['aplaude', 'rie', 'rie']) : 'rie'; s.sig = t + 1100 + Math.random() * 700; return; }
    if (habla && frase !== s.frase) { s.frase = frase; const d = DICE.find(([r]) => r.test(frase)); if (d) { s.pose = d[1]; s.sig = t + 1900; return; } }
    const l = (habla ? HABLA : CALLA).filter(x => x !== s.pose); s.pose = uno(l); s.sig = t + (habla ? 900 + Math.random() * 1100 : 2600 + Math.random() * 2600);
  }
  function mueve(el, t, dt) {
    const s = el._g ||= { pose: 'bolsillos', sig: t + 250, i: [...R.i], d: [...R.d], v: { i: [0, 0, 0, 0, 0], d: [0, 0, 0, 0, 0] }, c: 0, y: 0, g: 0, nace: t, boca: 0, bsig: 0, q: null,
      fijo: el.closest('#telon') ? 'victoria' : el.closest('.vuelo') ? 'saluda' : el.closest('.fiesta') ? 'fiesta' : '' };
    const n = s.n ||= { t: el.querySelector('.todo'), h: el.querySelector('.pcab'), b: el.querySelector('.boca'), p: el.querySelector('.parpado'), L: ['iz', 'de'].map(k => { const b = el.querySelector('.br.' + k), man = b.querySelector('.man'); return { b, man, lado: man.querySelector('.lado'), m: [...b.querySelectorAll('.m')], bol: el.querySelector('.bol.' + k), tela: b.querySelector('.tela'), luz: [...b.querySelectorAll('.brillo')], pli: b.querySelector('.pliegue') }; }) };
    const enPulla = !!el.closest('#pulla'), oye = typeof hablando !== 'undefined' && hablando;
    const habla = !parado && (t - voz < 160 || enPulla && (oye || t - s.nace < 2200)), g = chiste ? 9 : +(el.closest('.escena')?.dataset.guasa || 0), reir = dicha && !oye && !parado && !habla && voz > s.nace && t - voz > 120 && (g === 9 || g > 0 && indice < g);
    if (habla && frase !== s.frase && !s.fijo || t > s.sig || reir && s.pose !== 'rie' && s.pose !== 'aplaude') if (!parado && !(g && !habla && !dicha && voz > s.nace)) elige(s, t, habla, reir);
    const p = P[s.pose], w = t / 1000, late = parado ? 0 : 1;
    // muelle hacia la postura, con un vaivén para que nunca esté clavado
    const meta = { i: [...p.i], d: [...p.d] };
    const suma = (k, dx, dy, g = 0) => { meta[k][2] += dx; meta[k][3] += dy; meta[k][4] += g; };
    if (p.onda) { const k = Math.sin(w * 10); suma('d', k * 13, 0, k * 20); }
    if (p.palmas) { const k = (Math.sin(w * 15) + 1) * 11; suma('i', k, 0, k * .5); suma('d', k, 0, k * .5); }
    if (p.risa) { const k = Math.sin(w * 19) * 4; suma('i', 0, k); suma('d', 0, k); }
    if (p.bota) { const k = Math.sin(w * 12) * 8; suma('i', k, k); suma('d', -k, -k); }
    if (habla && !p.onda && !p.palmas) { if (p.i !== R.i) suma('i', Math.sin(w * 6.1) * 5, Math.cos(w * 5.3) * 6, Math.sin(w * 5.7) * 6); if (p.d !== R.d) suma('d', Math.sin(w * 6.7 + 1) * 5, Math.cos(w * 5.9) * 6, Math.sin(w * 6.3) * 6); }
    for (const k of ['i', 'd']) for (let j = 0; j < 5; j++) { const v = s.v[k]; v[j] += ((meta[k][j] - s[k][j]) * 190 - v[j] * 23) * dt; s[k][j] += v[j] * dt; }
    n.L.forEach((l, x) => {
      const k = x ? 'd' : 'i', b = s[k], [hx, hy, z] = HOMBRO[k], dentro = p[k] === R[k] && Math.hypot(b[2] - R[k][2], b[3] - R[k][3]) < 7, q = dentro ? 'bolsillo' : p.m[x];
      if (l.q !== q) { l.q = q; l.bol.style.display = dentro ? '' : 'none'; l.b.style.display = dentro ? 'none' : ''; l.m.forEach(e => { e.style.display = e.classList.contains(q) ? '' : 'none'; });
        l.lado.setAttribute('transform', `scale(${(x ? -1 : 1) * (q === 'dorso' ? -1 : 1)} 1)`); }
      if (dentro) return;
      const E = [hx + z * b[0], hy + b[1]], W = [hx + z * b[2], hy + b[3]], h = Math.hypot(W[0] - E[0], W[1] - E[1]) || 1, F = [W[0] + (E[0] - W[0]) / h * 12, W[1] + (E[1] - W[1]) / h * 12], [t1, t2, t3] = manga([hx, hy], E, F);
      l.tela.setAttribute('d', t1); l.luz.forEach(e => e.setAttribute('d', t2)); l.pli.setAttribute('d', t3);
      l.man.setAttribute('transform', `translate(${n1(W[0])} ${n1(W[1])}) rotate(${n1(z * b[4])})`);
    });
    const suave = 1 - Math.exp(-dt * 9), rie = p.risa && !parado; s.c += ((p.c || 0) - s.c) * suave; s.y += ((p.y || 0) - s.y) * suave;
    const bota = late * (rie ? Math.abs(Math.sin(w * 9.5)) * 13 : p.bota ? Math.abs(Math.sin(w * 6)) * 26 : habla ? Math.abs(Math.sin(w * 4.2)) * 6 : 0), gira = late * (Math.sin(w * (habla ? 2.3 : 1.1)) * (habla ? 1.5 : .8));
    n.t.setAttribute('transform', `translate(0 ${(-s.y - bota).toFixed(1)}) rotate(${gira.toFixed(2)} 335 990)`);
    n.h.setAttribute('transform', `rotate(${(s.c + late * (Math.sin(w * (habla ? 5.3 : 1.7)) * (habla ? 3.4 : 1.6) + (rie ? Math.sin(w * 19) * 3 : 0))).toFixed(1)} 319 285) translate(0 ${(habla ? Math.sin(w * 7) * 2.5 : 0).toFixed(1)})`);
    if (t > s.bsig) { s.bsig = t + 70 + Math.random() * 60; s.boca = rie ? 1.1 + Math.random() * .6 : habla ? (Math.random() < .18 ? 0 : .3 + Math.random() * .8) : s.fijo ? .55 : 0; n.b.setAttribute('transform', `translate(464 340) scale(${(1 - Math.min(1, s.boca) * .12).toFixed(2)} ${s.boca.toFixed(2)})`); }
    n.p.classList.toggle('cerrados', !!rie); if (s.rie !== !!reir) { s.rie = !!reir; el.closest('.escena,.charla')?.classList.toggle('risas', s.rie); }
  }
  (function reloj(t) {
    requestAnimationFrame(reloj); const paso = document.documentElement.classList.contains('bajos') || document.body.classList.contains('bajos') ? 38 : 15;
    if (t - antes < paso) return; const dt = Math.min(.045, (t - antes) / 1000); antes = t;
    if (quieto) return; document.querySelectorAll('.pres.vivo').forEach(e => mueve(e, performance.now(), dt));
  })(0);
  return { habla(si, f, pausa, i = 0, fin = false, gracia = false) { chiste = gracia; frase = f || ''; indice = i; dicha = fin; parado = !!pausa; if (si) voz = performance.now(); }, posturas: Object.keys(P) };
})();
