/* «Al pie de la letra»: el presentador pregunta, salen unas letras iguales para todos y cada uno escribe algo que empiece por cada una.
   El juego comprueba la letra; que la respuesta venga a cuento lo decide el jurado, que son los demás. Preguntas en letra.csv.
   Se carga en la tele y en los móviles (que solo usan empiezaPor). */
const VECES_LETRA = { corta: 1, normal: 2, larga: 3 }, ESCRIBE_LETRA = { peques: 60000, canalla: 45000, normal: 45000 }, PREMIO_LETRA = { vale: 100, unica: 150, mejor: 200 };
const SACO_LETRA = { peques: 'ABCDELMPRST', otros: 'AABCCDEEFGLLMMNOPPRSSTTV' };
const llano = t => String(t || '').toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');
const enPalabras = t => llano(t).split(/[^a-zñ0-9]+/).filter(Boolean), SOBRA = /^(el|la|los|las|lo|un|una|unos|unas|mi|mis|tu|tus|su|sus|al|del)$/;
const sinArticulo = p => { let i = 0; while (i < p.length - 1 && SOBRA.test(p[i])) i++; return p.slice(i); };
// Vale la primera palabra o la que va detrás del artículo: con la S, «Sartén» y «La sartén».
const empiezaPor = (t, l) => { const p = enPalabras(t), x = l.toLowerCase(); return !!p.length && (p[0][0] === x || sinArticulo(p)[0][0] === x); };
const PALABROTA = /^(put[ao]s?|putad.*|mierdas?|cabron.*|coño.*|pollas?|follar|folla.*|joder|jodid.*|cojon.*|gilipoll.*|hostias?|tetas?|penes?|vaginas?|maric.*|zorras?|culos?|imbecil.*|subnormal.*|sexo|porno.*|cipote.*|capull.*|chocho.*|picha.*)$/;
function pegaLetra(t, l) {              // por qué no vale una respuesta, o nada si pasa al jurado
  if (!t) return 'nada'; if (!empiezaPor(t, l)) return 'letra';
  const j = enPalabras(t).join(''); if (j.length < 2 || !/[aeiouy]/.test(j) || /(.)\1{3}/.test(j) || /[^aeiouy0-9]{6}/.test(j) || /asdf|sdfg|qwer|zxcv|hjkl/.test(j)) return 'rara';
  return cfg.nivel === 'peques' && enPalabras(t).some(x => PALABROTA.test(x)) ? 'taco' : '';
}
const preguntasLetra = () => J.letra?.[cfg.nivel] || J.letra?.normal || [];
function sacaLetras() {                 // distintas, y sin repetir las de la vez anterior si se puede
  const n = cfg.nivel === 'peques' ? 3 : 4, saco = SACO_LETRA[cfg.nivel] || SACO_LETRA.otros, r = [];
  for (const l of [...barajar([...saco].filter(x => !J.letrasDe?.includes(x))), ...barajar([...saco])]) if (r.length < n && !r.includes(l)) r.push(l);
  return J.letrasDe = r;
}
// Las respuestas iguales van juntas, aunque cambie el artículo, un acento o una letra.
function juntaLetras(letras) {
  const grupos = [];
  for (const p of jugadores()) {
    p.letRes = letras.map((l, i) => { const t = p.let?.[i] || ''; return { t, e: pegaLetra(t, l) }; });
    p.letRes.forEach((x, i) => {
      if (x.e) return; const k = sinArticulo(enPalabras(x.t)).join(''); let g = grupos.find(g => g.i === i && (g.k === k || Math.min(k.length, g.k.length) >= 5 && distancia(k, g.k) <= 1));
      if (!g) grupos.push(g = { i, l: letras[i], k, t: x.t[0].toUpperCase() + x.t.slice(1), ps: [], jueces: 0, si: 0, no: 0, risa: 0 }); if (!g.ps.includes(p)) g.ps.push(p); x.g = g;
    });
  }
  return grupos;
}
function repartirJurado(grupos) {       // al menos dos jueces por respuesta, y nadie juzga lo suyo
  const jueces = barajar(activos()), k = Math.max(3, Math.min(8, Math.ceil(grupos.length * 2.2 / Math.max(1, jueces.length))));
  jugadores().forEach(p => { p.jz = []; p.jv = []; });
  for (let v = 0; v < k; v++) for (const p of jueces) { const g = barajar(grupos).filter(g => !g.ps.includes(p) && !p.jz.includes(g)).sort((a, b) => a.jueces - b.jueces)[0]; if (g) { g.jueces++; p.jz.push(g); } }
  return Math.max(0, ...jueces.map(p => p.jz.length));
}
async function rondaLetra(n) {
  for (let i = 1; i <= n; i++) {
    if (!await hayGente(1)) break;
    const todas = preguntasLetra(); if (!todas.length) return; let libres = todas.filter(q => !J.usadas.has('l:' + q)); if (!libres.length) { todas.forEach(q => J.usadas.delete('l:' + q)); libres = todas; }
    const texto = barajar(libres)[0], letras = sacaLetras(), base = { n: i, total: n, texto, letras }; J.usadas.add('l:' + texto);
    jugadores().forEach(p => Object.assign(p, { let: null, letFin: false, letRes: null, jz: [], jv: [], lv: null, gana: 0 }));
    const dura = durVoz(texto) * VEL + (ESCRIBE_LETRA[cfg.nivel] || ESCRIBE_LETRA.normal);
    ganchos.voz(texto); fase('letra', base, dura); await espera(dura, () => activos().length && activos().every(p => p.letFin)); const sobra = Math.max(0, J.fin - T());
    await dormir(600); await acabarVoz();      // lo último que se estaba escribiendo
    const solo = jugadores().length === 1, jurado = !pocos(), grupos = juntaLetras(letras); let cands = [];
    if (jurado && grupos.length) {
      const k = repartirJurado(grupos), ms = 9000 + 3000 * k; ganchos.sonido('ataque'); ganchos.voz(jerga('Ahora el jurado sois vosotros.'));
      fase('letraJuez', { ...base, grupos }, ms); await espera(ms, () => activos().every(p => (p.jz || []).every((_, j) => p.jv[j] != null))); await acabarVoz();
      jugadores().forEach(p => (p.jz || []).forEach((g, j) => { const v = p.jv[j]; if (v === 0) g.no++; else if (v != null) { g.si++; if (v === 2) g.risa++; } }));
      grupos.forEach(g => { g.mal = g.no > g.si && g.no >= Math.min(2, g.jueces); });      // en la duda, vale
      for (const g of barajar(grupos.filter(g => !g.mal)).sort((a, b) => b.risa - a.risa || a.ps.length - b.ps.length)) if (cands.length < 4 && !cands.some(c => c.ps.some(p => g.ps.includes(p)))) cands.push(g);
      if (cands.length > 1) {
        cands = barajar(cands); const ms2 = Math.max(13000, (cands.reduce((a, g) => a + durVoz(g.t) + 700, 0) + 6000) * VEL), votado = () => activos().every(p => p.lv != null || cands.every(c => c.ps.includes(p)));
        fase('letraVoto', { ...base, cands }, ms2);
        for (const g of cands) { if (votado()) break; ganchos.voz(g.t + '.'); await espera(durVoz(g.t) * VEL + 700 * VEL, votado); }
        await espera(J.fin - T(), votado); cands.forEach((g, j) => { g.votos = jugadores().filter(p => p.lv === j).length; });
      } else cands = [];
    }
    const max = Math.max(0, ...cands.map(g => g.votos)), ganan = max ? cands.filter(g => g.votos === max) : [], pts = new Map();
    for (const p of jugadores()) {
      let s = 0; for (const x of p.letRes || []) if (x.g) { x.e = x.g.mal ? 'no' : jurado && x.g.ps.length === 1 ? 'unica' : 'vale'; if (x.e !== 'no') s += PREMIO_LETRA[x.e]; }
      if (ganan.some(g => g.ps.includes(p))) s += PREMIO_LETRA.mejor;
      if (solo && p.letRes?.every(x => x.e === 'vale')) s += Math.round(sobra / VEL / 1000) * 3;      // en solitario cuenta también la prisa
      if (s) pts.set(p, s);
    }
    repartir(pts); let record = 0, nuevo = false;
    if (solo) { const s = jugadores()[0].gana, K = 'pya_letra_record_' + cfg.nivel; try { record = +localStorage.getItem(K) || 0; if (s > record) { localStorage.setItem(K, s); nuevo = record > 0; record = s; } } catch {} }
    const orden = jugadores().filter(p => p.gana > 0).sort((a, b) => b.gana - a.gana), otras = barajar(grupos.filter(g => !g.mal && !ganan.includes(g))).sort((a, b) => b.risa - a.risa).slice(0, 5);
    ganchos.sonido(orden.length ? 'bien' : 'mal'); if (ganan.length) ganchos.voz(`${ganan[0].t}. Es de ${ganan[0].ps.map(p => p.nombre).join(' y ')}.`); else if (!orden.length) ganchos.voz(jerga('Aquí no puntúa nadie.'));
    fase('letraRes', { ...base, ganan, orden, otras, record, nuevo }, 10000); await espera(10000); await acabarVoz();
  }
}
// Lo que manda cada móvil. Devuelve true si hay que avisar a los demás.
function recibirLetra(p, m) {
  const d = J.d; if (m.n !== d.n) return false;
  if (m.t === 'letra' && J.fase === 'letra' && Array.isArray(m.v)) {
    p.let = d.letras.map((_, i) => String(m.v[i] || '').replace(/\s+/g, ' ').trim().slice(0, 40)); const fin = !!m.fin && p.let.some(Boolean); if (fin === p.letFin) return false;
    p.letFin = fin; if (fin) ganchos.sonido('entra'); return true;
  }
  if (m.t === 'letraJuez' && J.fase === 'letraJuez' && p.jz?.[m.i] && [0, 1, 2].includes(m.v)) { p.jv[m.i] = m.v; return p.jz.every((_, j) => p.jv[j] != null); }
  if (m.t === 'letraVoto' && J.fase === 'letraVoto' && d.cands[m.v] && !d.cands[m.v].ps.includes(p) && p.lv !== m.v) { p.lv = m.v; return true; }
  return false;
}
function vistaLetra(p, f, d) {
  const v = { n: d.n, texto: d.texto, letras: d.letras, peques: cfg.nivel === 'peques' };
  if (f === 'letra') return { ...v, v: p.let || [], fin: !!p.letFin };
  if (f === 'letraJuez') return { ...v, jz: (p.jz || []).map(g => [g.l, g.t]), r: d.letras && (p.jz || []).map((_, j) => p.jv[j] ?? null) };
  if (f === 'letraVoto') return { ...v, cands: d.cands.map(g => [g.l, g.t, g.ps.includes(p) ? 1 : 0]), r: p.lv ?? null };
  return { ...v, mias: (p.letRes || []).map(x => [x.t, x.e]), gana: p.gana || 0, mejor: d.ganan.some(g => g.ps.includes(p)) ? 1 : 0, ganan: d.ganan.map(g => [g.l, g.t, g.ps.map(q => q.nombre).join(' y ')]), solo: jugadores().length === 1, record: d.record, nuevo: d.nuevo };
}
// Para los bots: algo que decir con cada letra, venga o no a cuento.
const BOT_LETRA = { A: ['Almorranas', 'Aceitunas', 'Un armario'], B: ['Berenjena', 'Bocadillo', 'La bicicleta'], C: ['Calcetines', 'Un cuñado', 'Croquetas'], D: ['Dentadura', 'Dinosaurio', 'Dos cervezas'], E: ['Elefante', 'Escoba', 'Espárragos'], F: ['Fregona', 'Flan', 'Fuegos artificiales'], G: ['Gambas', 'Una gallina', 'Grapadora'], L: ['Lentejas', 'Lavadora', 'Un loro'], M: ['Morcilla', 'Mi suegra', 'Mortadela'], N: ['Natillas', 'Nada de nada', 'Nevera'], O: ['Orinal', 'Ornitorrinco', 'Oveja'], P: ['Pepinillo', 'Pantuflas', 'Un pato'], R: ['Rábano', 'Ratón', 'Ropa sucia'], S: ['Sardinas', 'Sofá', 'Salchichón'], T: ['Tortilla', 'Tarta', 'Un tractor'], V: ['Vecinos', 'Vaca', 'Ventilador'] };
