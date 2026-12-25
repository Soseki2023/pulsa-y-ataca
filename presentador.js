/* Mueve al presentador: brazos, manos, cabeza, cuerpo y boca. Cada postura da el ángulo del brazo y del antebrazo desde la vertical, en grados:
   positivo hacia fuera, negativo hacia dentro. i: brazo de la izquierda de la pantalla; d: el de la derecha; m: qué manos se ven; c: cabeza; y: cuánto sube el cuerpo; g: giro. */
const Gestos = (() => {
  const R = { i: [13, -9], d: [13, -30] };      // en los bolsillos
  const P = {
    bolsillos: { i: R.i, d: R.d, m: ['cerrada', 'cerrada'], c: 0 },
    abre: { i: [38, 96], d: [38, 96], m: ['abierta', 'abierta'], c: 3 },
    abreMas: { i: [58, 118], d: [58, 118], m: ['abierta', 'abierta'], c: -3, y: 6 },
    cuenta: { i: R.i, d: [24, 158], m: ['cerrada', 'indice'], c: 5 },
    avisa: { i: [22, 150], d: R.d, m: ['indice', 'cerrada'], c: -5 },
    senala: { i: R.i, d: [66, 92], m: ['cerrada', 'indice'], c: 6 },
    explica: { i: [16, -128], d: [30, 120], m: ['abierta', 'abierta'], c: 4 },
    explica2: { i: [30, 122], d: [16, -128], m: ['abierta', 'abierta'], c: -4 },
    jarras: { i: [52, -48], d: [52, -48], m: ['cerrada', 'cerrada'], c: -4 },
    hombros: { i: [30, 82], d: [30, 82], m: ['abierta', 'abierta'], c: 11, y: 12 },
    pulgar: { i: R.i, d: [30, 112], m: ['cerrada', 'pulgar'], c: 6 },
    piensa: { i: [12, -88], d: [16, -148], m: ['cerrada', 'indice'], c: 8 },
    saluda: { i: R.i, d: [62, 164], m: ['cerrada', 'abierta'], c: 6, onda: 1 },
    aplaude: { i: [6, -112], d: [14, -108], m: ['abierta', 'abierta'], c: 3, palmas: 1 },
    rie: { i: [22, -78], d: [22, -78], m: ['abierta', 'abierta'], c: -8, risa: 1 },
    victoria: { i: [146, 170], d: [146, 170], m: ['cerrada', 'cerrada'], c: -4, y: 14, bota: 1 }
  };
  const HABLA = ['abre', 'explica', 'cuenta', 'explica2', 'abreMas', 'senala', 'avisa', 'hombros', 'jarras', 'piensa', 'pulgar'], CALLA = ['bolsillos', 'bolsillos', 'jarras', 'piensa'];
  // Algunas frases piden un gesto concreto
  const DICE = [[/dibuj|monigote|mi creador/i, 'jarras'], [/^¡?(hola|bienvenid|buenas noches)|bienvenida/i, 'saluda'], [/enhorabuena|muy bien|gana |aplauso|bravo|campe/i, 'aplaude'], [/ja, ja|me río|me meo|descojon|risa/i, 'rie'], [/empezamos|¡suerte|¡a jugar|¡vamos/i, 'victoria'], [/nadie sabe|ni idea|no lo sé|no tengo/i, 'hombros'], [/cuidado|ojo|atent/i, 'avisa'], [/móvil|pantalla|botón/i, 'senala']];
  const uno = l => l[Math.floor(Math.random() * l.length)];
  let voz = 0, frase = '', indice = 0, dicha = false, parado = false, antes = 0;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function elige(s, t, habla, risa) {
    if (s.fijo) { s.pose = s.fijo === 'fiesta' ? uno(['aplaude', 'aplaude', 'victoria', 'pulgar', 'rie']) : s.fijo; s.sig = t + 1700 + Math.random() * 1200; return; }
    if (risa) { s.pose = s.pose === 'rie' ? uno(['aplaude', 'senala', 'rie']) : 'rie'; s.sig = t + 1100 + Math.random() * 700; return; }
    if (habla && frase !== s.frase) { s.frase = frase; const d = DICE.find(([r]) => r.test(frase)); if (d) { s.pose = d[1]; s.sig = t + 1900; return; } }
    const l = (habla ? HABLA : CALLA).filter(x => x !== s.pose); s.pose = uno(l); s.sig = t + (habla ? 900 + Math.random() * 1100 : 2600 + Math.random() * 2600);
  }
  function mueve(el, t, dt) {
    const s = el._g ||= { pose: 'bolsillos', sig: t + 250, i: [...R.i], d: [...R.d], v: { i: [0, 0], d: [0, 0] }, c: 0, y: 0, g: 0, nace: t, boca: 0, bsig: 0, q: null,
      fijo: el.closest('#telon') ? 'victoria' : el.closest('.vuelo') ? 'saluda' : el.closest('.fiesta') ? 'fiesta' : '' };
    const n = s.n ||= { t: el.querySelector('.todo'), h: el.querySelector('.pcab'), b: el.querySelector('.boca'), p: el.querySelector('.parpado'), L: ['iz', 'de'].map(k => { const b = el.querySelector('.br.' + k); return { b, a: b.querySelector('.ant'), m: [...b.querySelectorAll('.m')], bol: el.querySelector('.bol.' + k), man: b.querySelector('.man') }; }) };
    const enPulla = !!el.closest('#pulla'), oye = typeof hablando !== 'undefined' && hablando;
    const habla = !parado && (t - voz < 160 || enPulla && (oye || t - s.nace < 2200)), g = +(el.closest('.escena')?.dataset.guasa || 0), reir = dicha && !parado && !habla && voz > s.nace && t - voz > 170 && (g === 9 || g > 0 && indice < g);
    if (habla && frase !== s.frase && !s.fijo || t > s.sig || reir && s.pose !== 'rie' && s.pose !== 'aplaude') if (!parado && !(g && !habla && !dicha && voz > s.nace)) elige(s, t, habla, reir);
    const p = P[s.pose], w = t / 1000, late = parado ? 0 : 1;
    // muelle hacia la postura, con un vaivén para que nunca esté clavado
    const meta = { i: [...p.i], d: [...p.d] };
    if (p.onda) meta.d[1] += Math.sin(w * 11) * 17;
    if (p.palmas) { const k = (Math.sin(w * 15) + 1) * 13; meta.i[1] += k; meta.d[1] += k; meta.i[0] += k * .3; meta.d[0] += k * .3; }
    if (p.risa) { const k = Math.sin(w * 19) * 5; meta.i[1] += k; meta.d[1] += k; }
    if (p.bota) { const k = Math.sin(w * 12) * 9; meta.i[1] += k; meta.d[1] -= k; }
    if (habla && !p.onda && !p.palmas) { meta.i[1] += p.i === R.i ? 0 : Math.sin(w * 6.1) * 8; meta.d[1] += p.d === R.d ? 0 : Math.sin(w * 6.7 + 1) * 8; }
    for (const k of ['i', 'd']) for (const j of [0, 1]) { const v = s.v[k]; v[j] += ((meta[k][j] - s[k][j]) * 210 - v[j] * 21) * dt; s[k][j] += v[j] * dt; }
    n.L.forEach((l, x) => {
      const k = x ? 'd' : 'i', z = x ? -1 : 1, [a, f] = s[k], [ra, rf] = R[k], ho = x ? [482, 342] : [190, 337], co = x ? [508, 474] : [165, 474];
      l.b.setAttribute('transform', `rotate(${(z * (a - ra)).toFixed(1)} ${ho})`); l.a.setAttribute('transform', `rotate(${(z * (f - rf - (a - ra))).toFixed(1)} ${co})`);
      const dentro = p[k] === R[k] && Math.abs(a - ra) + Math.abs(f - rf) < 9, q = dentro ? 'bolsillo' : p.m[x];
      if (l.q !== q) { l.q = q; l.bol.style.display = dentro ? '' : 'none'; l.man.style.display = dentro ? 'none' : ''; l.m.forEach(e => { e.style.display = e.classList.contains(q) ? '' : 'none'; }); l.man.setAttribute('transform', `translate(${x ? '449 590' : '180 588'}) rotate(${x ? 30 : -9}) scale(1.18)`); }
    });
    const suave = 1 - Math.exp(-dt * 9), rie = p.risa && !parado; s.c += ((p.c || 0) - s.c) * suave; s.y += ((p.y || 0) - s.y) * suave;
    const bota = late * (rie ? Math.abs(Math.sin(w * 9.5)) * 13 : p.bota ? Math.abs(Math.sin(w * 6)) * 26 : habla ? Math.abs(Math.sin(w * 4.2)) * 6 : 0), gira = late * (Math.sin(w * (habla ? 2.3 : 1.1)) * (habla ? 1.5 : .8));
    n.t.setAttribute('transform', `translate(0 ${(-s.y - bota).toFixed(1)}) rotate(${gira.toFixed(2)} 335 990)`);
    n.h.setAttribute('transform', `rotate(${(s.c + late * (Math.sin(w * (habla ? 5.3 : 1.7)) * (habla ? 3.4 : 1.6) + (rie ? Math.sin(w * 19) * 3 : 0))).toFixed(1)} 319 285) translate(0 ${(habla ? Math.sin(w * 7) * 2.5 : 0).toFixed(1)})`);
    if (t > s.bsig) { s.bsig = t + 70 + Math.random() * 60; s.boca = rie ? .8 + Math.random() * .45 : habla ? (Math.random() < .18 ? 0 : .3 + Math.random() * .8) : s.fijo ? .55 : 0; n.b.setAttribute('transform', `translate(464 340) scale(${(1 - Math.min(1, s.boca) * .12).toFixed(2)} ${s.boca.toFixed(2)})`); }
    n.p.classList.toggle('cerrados', !!rie);
  }
  (function reloj(t) {
    requestAnimationFrame(reloj); const paso = document.documentElement.classList.contains('bajos') || document.body.classList.contains('bajos') ? 38 : 15;
    if (t - antes < paso) return; const dt = Math.min(.045, (t - antes) / 1000); antes = t;
    if (quieto) return; document.querySelectorAll('.pres.vivo').forEach(e => mueve(e, performance.now(), dt));
  })(0);
  return { habla(si, f, pausa, i = 0, fin = false) { frase = f || ''; indice = i; dicha = fin; parado = !!pausa; if (si) voz = performance.now(); }, posturas: Object.keys(P) };
})();
