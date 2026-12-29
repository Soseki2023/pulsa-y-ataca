/* Bots: jugadores automáticos que juegan solos a todas las pruebas mandando los mismos mensajes que un móvil.
   En la tele y en el móvil que crea la partida se eligen en los ajustes y empiezan siempre en 0. Con ?debug en la dirección hay además velocidad y salto de prueba, también en el móvil. */
const DEBUG = new URLSearchParams(location.search).has('debug');
const esBot = id => /^BOTBOTBOTB[A-Z]{2}$/.test(id);
const Bots = (() => {
  if (!DEBUG && !/tele\.html$/.test(location.pathname)) return { hay: false, max: () => 0, cuantos: () => 0 };
  const NOMBRES = 'Paco,Lola,Manolo,Pepi,Curro,Chelo,Fermín,Puri,Nacho,Maruja,Benito,Conchi,Ramón,Loli,Tomás,Encarna,Quique,Toñi,Chema,Rosario,Emilio,Pili,Germán,Nati,Rufino,Mari,Julián,Charo,Ovidio,Merche,Isidro,Trini,Blas,Amparo,Gregorio,Reme,Fulgencio,Vicenta,Casimiro,Eulalia'.split(',');
  const ID = i => 'BOTBOTBOTB' + String.fromCharCode(65 + Math.floor(i / 26), 65 + i % 26), azar = (a, b) => a + Math.random() * (b - a), uno = l => l[Math.floor(Math.random() * l.length)];
  const max = () => cfg.jugadores - (MOVIL || !DEBUG ? 1 : 0), cuantos = () => Math.max(0, Math.min(DEBUG ? cfg.bots ?? max() : J.bots || 0, max()));
  const cabeza = new Map();                    // lo que piensa cada bot: destreza y plan para la fase actual
  let nf = -1, entra = 0;
  const di = (p, o) => recibir({ id: p.id, ...o });
  const listo = b => b.destreza ??= azar(.35, .85);

  function sala() {
    const n = Math.min(cuantos(), Math.max(0, cfg.jugadores - jugadores().filter(p => !esBot(p.id)).length));      // dejan su sitio a las personas
    jugadores().filter(p => esBot(p.id)).forEach(p => { if (NOMBRES.findIndex((_, i) => ID(i) === p.id) >= n) { J.jug.delete(p.id); difundir(); } });
    if (performance.now() - entra < 140) return;
    for (let i = 0; i < n; i++) if (!J.jug.has(ID(i)) && !J.vetados?.has(ID(i)) && jugadores().length < cfg.jugadores) { entra = performance.now(); recibir({ id: ID(i), t: 'hola', nombre: 'Bot ' + NOMBRES[i], nuevo: 1 }); return; }
    // El tema lo votan solo las personas.
  }
  // Al empezar cada fase se decide cuándo y qué hará cada bot. «en» son milisegundos de juego desde que empieza.
  function planea(p, b, bots) {
    const d = J.d, s = listo(b), acierta = Math.random() < s; b.hecho = false; b.en = Infinity; b.que = null;
    const haz = (en, que) => { b.en = en; b.que = que; }, otra = (ops, ok, fuera = []) => { const l = ops.map((_, i) => i).filter(i => i !== ok && !fuera.includes(i)); return l.length ? uno(l) : ok; };
    if (J.fase === 'pregunta') haz(azar(2500, 11000 - 5000 * s), () => ({ t: 'resp', v: d.ok != null && acierta ? d.ok : d.ok != null ? otra(d.ops, d.ok) : Math.floor(Math.random() * d.ops.length) }));
    if (J.fase === 'pulsa' && puedePulsar(p) && Math.random() < Math.min(.6, 2.5 / bots)) haz((d.lee.ini + d.lee.dur * azar(.45, 1.1)) * VEL + azar(300, 5000), () => ({ t: 'pulsa' }));
    if (J.fase === 'turno' && J.turno === p) haz(azar(1200, 4500), () => ({ t: 'resp', v: acierta ? J.sabe : otra(d.ops, J.sabe, d.malas) }));
    if (J.fase === 'ataque' && J.ataques.some(a => a.p === p)) haz(azar(1500, 5000), () => ({ t: 'ataque', arma: uno(d.armas), rival: uno(entidades().filter(e => e !== ent(p)))?.id }));
    if (J.fase === 'parejas') haz(azar(2500, 5000), () => { b.en += azar(1800, 5200) * (1.4 - s); b.sigue = (p.v || 0) + 1 < d.pares; return { t: 'par', v: (p.v || 0) + 1 }; });
    if (J.fase === 'frase' && p.mano) haz(azar(2500, 12000), () => { if (p.cambios && Math.random() < .25) { b.en += azar(1500, 4000); b.sigue = true; return { t: 'cambia', n: p.cambios }; } return { t: 'final', v: Math.floor(Math.random() * 4) }; });
    if (J.fase === 'letra') haz(azar(9000, 30000), () => ({ t: 'letra', n: d.n, fin: 1, v: d.letras.map(l => Math.random() < .3 + s * .6 ? uno(BOT_LETRA[l] || ['']) : '') }));
    if (J.fase === 'letraJuez' && p.jz?.length) { let i = 0; haz(azar(2000, 4000), () => { b.en += azar(1200, 2600); b.sigue = i + 1 < p.jz.length; return { t: 'letraJuez', n: d.n, i: i++, v: uno([0, 1, 1, 1, 2]) }; }); }
    if (J.fase === 'letraVoto') { const l = d.cands.map((_, i) => i).filter(i => !d.cands[i].ps.includes(p)); if (l.length) haz(azar(3000, 9000), () => ({ t: 'letraVoto', n: d.n, v: uno(l) })); }
    if (J.fase === 'jurado' && p.juez) haz(azar(3000, 9000), () => ({ t: 'juzga', v: Math.floor(Math.random() * J.d.grupos[p.grupo].ops.length) }));
    if (J.fase === 'dibElige' && J.dib.p === p) haz(azar(1000, 2500), () => ({ t: 'elige', v: Math.floor(Math.random() * d.palabras.length) }));
    if (J.fase === 'dibujo' && J.dib.p === p) {
      const mio = garabatoDe(J.dib.palabra); let i = 0; if (!mio) return;      // siempre la sabe: ver palabrasBot
      haz(900, () => { const [c, g, l] = mio[i]; b.en += 700; b.sigue = ++i < mio.length; return { t: 'trazo', v: [['t', i, c, g, l]] }; });
    } else if (J.fase === 'dibujo') {
      const sale = J.dur * azar(.25, 1.25 - .5 * s);
      haz(azar(3000, 9000), () => { const ya = T() - J.ini >= sale; b.en += azar(4000, 9000); b.sigue = !ya; return { t: 'adivina', v: ya ? J.dib.palabra : uno(J.palabras)[0] }; });
    }
    if (J.fase === 'ronca') {
      const tope = azar(6, 17);
      haz(azar(800, 2500), () => { const x = p.saco; if (!x || x.est !== 'dentro') { b.sigue = false; return null; } b.en += azar(1100, 2600); b.sigue = true; return { t: 'ronca', v: x.obj.length && x.ruido >= tope ? 'sale' : 'coge', n: x.obj.length }; });
    }
    if (J.fase === 'simonToca' && J.simon.has(p)) haz(azar(1000, 2400) + d.sec.length * 380, () => ({ t: 'simon', n: d.n, v: Math.random() < 1 - d.sec.length * .05 * (1.35 - s) ? d.sec : [...d.sec.slice(0, -1), (d.sec.at(-1) + 1) % 4] }));
    if (J.fase === 'ruleta' && J.lanza.p === p) haz(azar(1000, 2500), () => ({ t: 'lanza' }));
    if (J.fase === 'apuesta') haz(azar(1500, 7000), () => ({ t: 'apuesta', v: uno([0, .25, .5, .5, 1]) }));
    if (J.fase === 'reto') {
      if (d.tipo === 'toques') { const ritmo = azar(4, 8); haz(500, () => { b.en += 400; b.sigue = T() - J.ini < J.dur - 300; return { t: 'reto', v: Math.round((T() - J.ini) / 1000 * ritmo) }; }); }
      if (d.tipo === 'crono') { const v = Math.max(1000, d.meta * (1 + azar(-.3, .3) * (1.1 - s))); haz(v, () => ({ t: 'reto', v: Math.round(v) })); }
      if (d.tipo === 'semaforo' && d.verde) { const v = azar(230, 750); haz(v, () => ({ t: 'reto', v: Math.round(v) })); }
      if (d.tipo === 'semaforo' && !d.verde && Math.random() < .05) haz(azar(700, 2300), () => ({ t: 'reto', v: -1 }));
    }
  }
  function patata(p, b) {
    const x = J.patatas.find(x => x.p === p && !x.pum); if (!x) return;
    if (b.nq !== x.nq) { b.nq = x.nq; b.pat = Math.max(T(), x.castigo) + azar(1500, 5000); return; }
    if (T() >= b.pat) { b.pat = Infinity; di(p, { t: 'patata', nq: x.nq, v: Math.random() < listo(b) ? x.q.ok : (x.q.ok + 1) % x.q.ops.length }); }
  }
  setInterval(() => {
    if (J.fase === 'config' || J.pausa) return;
    if (J.fase === 'sala' && !J.enJuego && !J.reanuda) sala();
    const l = jugadores().filter(p => esBot(p.id)); if (!l.length) return;
    let cambia = false; l.forEach(p => { if (!p.on) { p.on = true; cambia = true; } p.visto = Date.now(); if (!cabeza.has(p.id)) cabeza.set(p.id, {}); }); if (cambia) difundir();
    if (!J.enJuego) return;
    if (nf !== J.nf) { nf = J.nf; l.forEach(p => planea(p, cabeza.get(p.id), l.length)); }
    for (const p of l) {
      const b = cabeza.get(p.id); if (J.fase === 'patata') { patata(p, b); continue; }
      if (b.hecho || nf !== J.nf || T() - J.ini < b.en || (J.fase === 'pregunta' && T() < (p.hielo || 0))) continue;
      b.sigue = false; const o = b.que(), pasado = T() - J.ini; b.hecho = !b.sigue; if (o) di(p, { rt: pasado / VEL, ...o });
    }
  }, 90);
  return { hay: true, max, cuantos, pon(n) { n = n === 'todos' ? max() : Math.max(0, Math.min(max(), cuantos() + +n)); if (DEBUG) cfg.bots = n; else J.bots = n; } };
})();
