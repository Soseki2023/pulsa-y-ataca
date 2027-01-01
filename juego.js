/* Lógica del concurso. Se ejecuta en la página de la tele. */
const COLORES = [
  ['Rojos', '#E4312B'], ['Azules', '#1F5FD6'], ['Verdes', '#118A4E'], ['Morados', '#7A2BBF'],
  ['Rosas', '#D6247F'], ['Naranjas', '#C65100'], ['Turquesas', '#0B7F8C'], ['Negros', '#17130F']
];
const DURACION = { corta: 5, normal: 8, larga: 12 };   // preguntas por ronda
const SIMON_MAX = { corta: 7, normal: 9, larga: 11 };      // colores de la serie más larga
const TIEMPO = { tema: 4500, pregunta: 15000, solucion: 5500, pulsa: 20000, elegir: 7000, ataque: 14000, intro: 7000, marcador: 7000, apuesta: 14000, toques: 8000, crono: 13000, ruleta: 10000, giro: 5500, giroRes: 5000, patataRes: 7500, ronca: 25000, roncaRes: 7500, parejas: 60000, dibElige: 10000, dibujo: 60000, dibRes: 8000 };
// Dibujan todos, uno detrás de otro. Cuantos más sois, más corto es cada turno.
const turnoDibujo = n => ({ elige: n > 8 ? 7000 : 10000, dibuja: Math.max(25000, Math.min(60000, 68000 - 2000 * n)), final: n > 8 ? 5000 : 8000 });
const TELON = 1700, TENSION = 1300;            // cortinilla al empezar cada prueba y suspense antes de la solución
const PAREJAS = { corta: 1, normal: 2, larga: 3 };
const SIMBOLOS = ['🐶', '🍕', '🚀', '🎸', '⚽', '🌵', '👻', '🎁', '🍉', '🦄', '🚗', '🌙', '🔑', '🎩', '🐙', '🍩', '🌈', '🦖', '🎲', '🍓', '🐸', '✂️'];
const PATATAS = { corta: 2, normal: 3, larga: 4 };      // tandas de patata caliente
const ROBO = 150, ESPERA_HIELO = 5000, CRONO = [7, 30];   // el reloj a ciegas pide un tiempo al azar entre estos segundos

const cfg = { jugadores: 28, modo: 'equipos', equipos: 4, duracion: 'normal', voz: true, nivel: 'normal',
  rondas: { todos: true, pulsador: true, parejas: true, mayoria: true, musica: true, ataque: true, dibujo: true, patata: true, ronca: true, frases: true, presentador: true, retos: true, simon: true, final: true, letra: true, ruleta: true, chat: true } };
let VEL = Number(new URLSearchParams(location.search).get('vel')) || 1; // solo para pruebas

const J = { fase: 'config', d: {}, fin: 0, dur: 0, ronda: null, equipos: [], jug: new Map(), banco: [], todas: [], opiniones: [], palabras: [], usadas: new Set(), canciones: [], enJuego: false };
const ganchos = { cambio() {}, sonido() {}, voz() {}, musica() {}, enviar() {}, trazo() {}, hablando: () => false, sonando: () => true, prepara() {}, ordenaVideos: l => l, ordenaTanda: l => l, ordenaMusica: l => l };
// Nadie pisa al presentador: antes de pasar a otra cosa se espera a que acabe la frase, con un tope por si falla el audio.
const acabarVoz = (tope = 9000) => espera(tope * VEL, () => J.saltar || !ganchos.hablando());

/* --- reloj con pausa --- */
let pausaDesde = 0, pausado = 0;
const T = () => ((pausaDesde || performance.now()) - pausado) * VEL;
function pausar() {
  if (pausaDesde) { pausado += performance.now() - pausaDesde; pausaDesde = 0; }
  else pausaDesde = performance.now();
  J.pausa = !!pausaDesde; ganchos.musica(J.pausa ? 'pausa' : 'sigue'); difundir();
}
// Antes de saltarse nada por falta de gente, da 30 segundos para que vuelvan a conectarse.
async function hayGente(min) { if (activos().length < min) await espera(30000, () => activos().length >= min); return activos().length >= min; }
class Fin extends Error {}
class Salto extends Error {}                   // modo debug: pasa a la prueba siguiente
let abortar = false;
const dormir = ms => new Promise(r => setTimeout(r, ms));
async function espera(ms, listo = () => false) {
  const hasta = T() + ms;
  while (T() < hasta) {
    if (abortar) throw new Fin();
    if (J.salta) { J.salta = false; if (J.saltable) throw new Salto(); }
    if (!J.pausa && listo()) break;
    await dormir(40);
  }
}
const barajar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* --- jugadores y equipos --- */
const jugadores = () => [...J.jug.values()];
const activos = () => jugadores().filter(p => p.on);
const porEquipos = () => cfg.modo === 'equipos' && cfg.jugadores > 1;
const ent = p => porEquipos() ? J.equipos[p.eq] : p;
const entidades = () => porEquipos() ? J.equipos.filter(e => jugadores().some(p => p.eq === e.i)) : jugadores();
const clasif = () => [...entidades()].sort((a, b) => b.pts - a.pts);
const puesto = e => 1 + entidades().filter(x => x.pts > e.pts).length;
function crearEquipos() {
  J.equipos = COLORES.slice(0, cfg.equipos).map(([nombre, color], i) => ({ id: 'e' + i, i, nombre, color, pts: 0, ini: 0 }));
  jugadores().forEach(p => { if (p.eq >= cfg.equipos) p.eq = null; });
}
function equipoMenor() {
  const n = J.equipos.map(e => jugadores().filter(p => p.eq === e.i).length);
  return n.indexOf(Math.min(...n));
}
function sumar(e, n) { e.pts = Math.max(0, Math.round(e.pts + n)); }
// Reparte puntos: en individual van al jugador; por equipos se suma la media, para que no gane el equipo más numeroso.
function repartir(puntos) {
  jugadores().forEach(p => { p.gana = Math.round(puntos.get(p) || 0); p.aporta = (p.aporta || 0) + p.gana; });
  if (!porEquipos()) return jugadores().forEach(p => sumar(p, p.gana));
  J.equipos.forEach(e => {
    const m = jugadores().filter(p => p.eq === e.i && (p.on || puntos.has(p)));
    if (m.length) sumar(e, m.reduce((s, p) => s + (puntos.get(p) || 0), 0) / m.length);
  });
}

/* --- tema de las preguntas: lo votan los jugadores en la sala --- */
// Canalla se vota como un tema más; si gana, la partida entera pasa a ese modo y al volver a la sala se quita.
const temasVoto = () => J.modos?.canalla?.banco.length ? [...TEMAS, NIVELES.find(n => n[0] === 'canalla')] : TEMAS;
const votosTema = () => temasVoto().map(([id]) => activos().filter(p => p.voto === id).length);
const temaDe = id => [...TEMAS, ...NIVELES].find(t => t[0] === id) || TEMAS.at(-1);
const hayVoto = () => cfg.nivel === 'normal';
const valeSi = () => ({ equipos: porEquipos(), individual: !porEquipos(), ruleta: cfg.rondas.ruleta, jurado: J.enJuego ? !pocos() : cfg.jugadores > 2, esPeques: cfg.nivel === 'peques', noPeques: cfg.nivel !== 'peques' });
const reglasDe = (id, solo) => { const p = id === 'bienvenida' && PRESENTA[cfg.nivel]?.bienvenida || reglasModo(id) || REGLAS[id], v = valeSi(); return (solo && p.s || p.g).filter(f => !f.si || v[f.si]).map(f => f.f || f); };
// Coge una frase de un grupo sin repetir hasta que salgan todas, tampoco entre partidas.
function unaDe(l, k) {
  let ya = {}; try { ya = JSON.parse(localStorage.getItem('vuzz_dichas')) || {}; } catch {}
  k = cfg.nivel + k; let u = ya[k] || [], libres = l.filter(x => !u.includes(claveVoz(x))); if (!libres.length) { libres = l.length > 1 ? l.filter(x => claveVoz(x) !== u.at(-1)) : l; u = []; }
  const x = barajar(libres)[0]; ya[k] = [...u, claveVoz(x)]; try { localStorage.setItem('vuzz_dichas', JSON.stringify(ya)); } catch {} return x;
}
// La bienvenida, montada con piezas distintas cada vez.
function bienvenida(solo) {
  const g = GUION[cfg.nivel] || GUION.normal, s = solo ? g.S : {}, v = valeSi(), de = k => { const l = s[k] || (solo ? [] : g[k]); return l?.length ? [unaDe(l, (solo ? 's' : '') + k)] : []; };
  const tema = g.TEMA[J.tema]?.length ? [unaDe(g.TEMA[J.tema], 'T' + J.tema)] : [];
  const una = Math.random() < .5;      // para que no se alargue: con tema, a veces no habla de sí mismo; y o dice quién gana o da un aviso
  return [...de('SALUDA'), ...tema, ...(tema.length && una ? [] : de('SOBRE')), ...de('PRUEBAS'), ...de('MANDO'), ...(solo ? [] : de(v.equipos ? 'EQUIPOS' : 'INDIVIDUAL')), ...(v.ruleta ? de('RULETA') : []), ...(Math.random() < .4 ? de('GANA') : de('AVISO')), ...de('ARRANCA')];
}
const refranes = () => J.refranes?.[cfg.nivel] || [], hayRefranes = () => cfg.rondas.frases !== false && !!refranes().length;
function elegirTema(id) {                    // sin id, gana el más votado; si hay empate, a suertes; sin votos, el remix
  if (!hayVoto()) id = cfg.nivel; else if (id && id !== 'canalla' && NIVELES.some(n => n[0] === id)) id = null;
  if (!id) { const v = votosTema(), max = Math.max(...v); id = max ? barajar(temasVoto().filter((_, i) => v[i] === max))[0][0] : 'remix'; }
  if (id === 'canalla') cfg.nivel = id;
  J.tema = temaDe(id)[0];
  J.banco = J.tema === 'remix' ? J.todas : J.modos[J.tema]?.banco || J.todas.filter(q => q.tema === J.tema);
  J.opiniones = J.modos[J.tema]?.opiniones || J.opinionesDe; J.palabras = J.modos[J.tema]?.palabras || J.palabrasDe;
  if (!J.banco.length) J.banco = J.todas;
  if (hayRefranes()) { const l = J.banco.filter(q => q.cat !== 'Refranes'); if (l.length) J.banco = l; }      // los refranes tienen su propia prueba
}

/* --- volver a la partida desde otra pestaña, otro navegador u otro aparato --- */
const igual = (a, b) => limpio(String(a || '')) === limpio(String(b || '')) && limpio(String(a || '')) !== '';
function cambiarAparato(p, id) {             // el jugador sigue siendo el mismo, con sus puntos, pero desde otro sitio
  (J.sustituidos ||= new Map()).set(p.id, p); J.sustituidos.delete(id);
  if (J.juzgado?.includes(p.id)) J.juzgado.push(id);
  const l = [...J.jug.values()]; p.id = id; p.on = false; p.clave = ''; p.ve = false; p.dibN = 0;
  J.jug.clear(); l.forEach(x => J.jug.set(x.id, x));
}
function reconocer(m) {                      // devuelve el jugador, 'preguntar' o null si es alguien nuevo
  const viejo = J.sustituidos?.get(m.id);
  if (viejo) { if (!m.aqui || !jugadores().includes(viejo)) return 'otro'; cambiarAparato(viejo, m.id); return viejo; }
  const libres = jugadores().filter(x => x.id !== J.anfitrion && !esBot(x.id));
  const elegido = m.soy && libres.find(x => x.nombre === m.soy);
  const fuera = !m.nuevo && libres.find(x => !x.on && igual(x.nombre, m.nombre));
  if (elegido || fuera) { cambiarAparato(elegido || fuera, m.id); return elegido || fuera; }
  const personas = jugadores().filter(x => !esBot(x.id)).length, lleno = personas >= cfg.jugadores, dudas = libres.filter(x => !x.on || igual(x.nombre, m.nombre));
  if ((J.enJuego || lleno) && dudas.length && (lleno || !m.nuevo)) return { f: 'quien', nombres: dudas.map(x => x.nombre), lleno };
  if (lleno) return 'llena';
  // Los bots dejan su sitio a las personas. Con la partida empezada no se quita ninguno, porque puede estar jugando.
  if (!J.enJuego && jugadores().length >= cfg.jugadores) { const b = jugadores().filter(x => esBot(x.id)).pop(); if (b) J.jug.delete(b.id); }
  return null;
}

// Cada jugador lleva su monstruito. Si ya lo ha cogido otro, le toca el mismo en otro color.
function ponerBicho(p, b) {
  p.pide = b; b = Number.isInteger(b) ? Math.abs(b) % BICHOS : Math.floor(Math.random() * BICHOS);
  const hay = x => jugadores().some(q => q !== p && q.bicho === x);
  for (let i = 0; i < BICHOS && hay(b); i++) b = i % 8 === 7 ? (b + 8) % BICHOS : b - b % 8 + (b + 1) % 8;
  p.bicho = b; p.color = TINTE[b % 8];
}
const bichosDe = e => porEquipos() ? jugadores().filter(p => p.eq === e.i).sort((a, b) => b.aciertos - a.aciertos).slice(0, 3).map(p => p.bicho) : [e.bicho];

/* --- mensajes de los móviles --- */
function recibir(m) {
  if (!m || typeof m.id !== 'string' || !/^[A-Z]{12}$/.test(m.id)) return;
  let p = J.jug.get(m.id);
  if (m.t === 'adios') { if (p) { p.on = false; difundir(); } return; }
  if (J.vetados?.has(m.id)) return ganchos.enviar(m.id, { f: 'quitado' });
  if (m.t === 'hola') {
    if (!p) {
      if (J.fase === 'config') return ganchos.enviar(m.id, { f: 'cerrada' });
      const quien = reconocer(m);
      if (typeof quien === 'string') return ganchos.enviar(m.id, { f: quien });
      if (quien?.f) return ganchos.enviar(m.id, quien);
      p = quien;
    }
    if (!p) {
      let nombre = String(m.nombre || '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Jugador', n = 2;
      const pedido = nombre;
      while (jugadores().some(x => x.nombre.toLowerCase() === nombre.toLowerCase())) nombre = pedido.slice(0, 11) + ' ' + n++;
      p = { id: m.id, nombre, eq: null, pts: 0, ini: 0, aciertos: 0 }; ponerBicho(p, m.b);
      if (J.enJuego && porEquipos()) p.eq = equipoMenor();
      J.jug.set(p.id, p); ganchos.sonido('entra');
    }
    if (J.fase === 'sala' && !J.enJuego && Number.isInteger(m.b) && m.b !== p.pide) { ponerBicho(p, m.b); difundir(); }
    p.audio = !!m.a; const antes = p.on; p.on = true; p.visto = Date.now();
    if (antes !== true) { p.clave = p.dvPide = ''; difundir(); } else if (m.k !== p.k) enviarA(p, true); else ganchos.enviar(p.id, { f: 'eco' });
    return;
  }
  if (!p) return ganchos.enviar(m.id, { f: J.sustituidos?.has(m.id) ? 'otro' : 'fuera' });
  p.on = true; p.visto = Date.now();
  if (m.t === 'dv') { p.dv = Array.isArray(m.v) ? m.v.slice(0, 40) : []; p.dvMal = m.err ? String(m.err) : ''; return; }      // los vídeos que ya le han llegado
  if (m.t === 'chat') return recibirChat(p, m);
  if (J.pausa) return;
  const d = J.d, pasado = T() - J.ini;
  // El móvil mide su propio tiempo de reacción para compensar la latencia (hasta 1,5 s).
  const rt = Math.max(pasado - 1500 * VEL, Math.min(pasado, Number(m.rt) * VEL || pasado));
  if (m.t === 'tema' && hayVoto() && J.fase === 'sala' && !J.reanuda && temasVoto().some(t => t[0] === m.v)) p.voto = m.v;
  else if (m.t === 'equipo' && J.fase === 'sala' && porEquipos() && J.equipos[m.v]) p.eq = m.v;
  else if (m.t === 'resp' && J.fase === 'pregunta' && !p.r && T() >= (p.hielo || 0) - 400 && d.ops[m.v] !== undefined) p.r = { v: m.v, rt };
  else if (m.t === 'pulsa' && J.fase === 'pulsa' && puedePulsar(p) && !J.pulsan.some(x => x.p === p)) {
    if (!J.pulsan.length) {
      ganchos.voz(''); ganchos.sonido('pulsador');
      d.lee.tope = parteLeida(pasado / VEL, d.lee); jugadores().forEach(x => x.on && ganchos.enviar(x.id, { f: 'corte', v: d.lee.tope }));
    }       // el primero corta la lectura de la pregunta
    J.pulsan.push({ p, rt }); return;
  }
  else if (m.t === 'resp' && J.fase === 'turno' && J.turno === p && J.turnoR == null && d.ops[m.v] !== undefined && !d.malas.includes(m.v)) { J.turnoR = m.v; return; }
  else if (m.t === 'ataque' && J.fase === 'ataque') {
    const a = J.ataques.find(x => x.p === p && !x.hecho);
    const rival = J.rey ? J.rey : entidades().find(e => e.id === m.rival);
    if (a && d.armas.includes(m.arma) && (m.arma === 'doble' || (rival && rival !== ent(p)))) a.hecho = { arma: m.arma, rival };
    else return;
  }
  else if (m.t === 'par' && J.fase === 'parejas') {
    if (!Number.isInteger(m.v) || m.v <= (p.v || 0) || m.v > d.pares) return;
    p.v = m.v; p.ms = rt;
  }
  else if (m.t === 'final' && J.fase === 'frase' && p.mano?.[m.v] && p.fin == null) p.fin = m.v;
  else if (m.t === 'cambia' && J.fase === 'frase' && p.mano && p.fin == null && p.cambios > 0 && m.n === p.cambios) { p.cambios--; daMano(p); }
  else if (m.t === 'juzga' && J.fase === 'jurado') { const g = d.grupos.find(g => g.juez === p); if (!g?.ops[m.v] || g.elegida != null) return; g.elegida = m.v; }
  else if (m.t === 'elige' && J.fase === 'dibElige' && J.dib.p === p && d.palabras[m.v]) { J.dib.elegida = d.palabras[m.v]; return; }
  else if (m.t === 'lienzo' && (J.fase === 'dibujo' || J.fase === 'dibRes')) { p.ve = p !== J.dib.p || J.dib.log.length > 0; p.dibN = 0; return; }
  else if (m.t === 'trazo' && J.fase === 'dibujo' && J.dib.p === p && Array.isArray(m.v)) return m.v.slice(0, 20).forEach(apuntarTrazo);
  else if (m.t === 'adivina' && J.fase === 'dibujo' && J.dib.p !== p && !p.r) {
    const txt = String(m.v || '').trim().slice(0, 24); if (!txt || T() - (p.intento || -1e9) < 300 * VEL) return;
    p.intento = T(); const d2 = Math.min(...J.dib.valen.map(x => distancia(limpio(txt), limpio(x))));
    const largo = limpio(J.dib.palabra).length;
    if (d2 === 0 || (d2 === 1 && largo >= 5)) { p.r = { v: 0, rt }; p.casi = false; ganchos.sonido('entra'); }
    else { p.casi = d2 <= 2 && largo >= 4; p.ult = txt; p.fallos++; J.dib.intentos.push({ p, txt }); J.dib.intentos = J.dib.intentos.slice(-7); }
  }
  else if (String(m.t).startsWith('letra')) { if (!recibirLetra(p, m)) return; }
  else if (m.t === 'ronca' && J.fase === 'ronca') { if (!robar(p, m)) return; }
  else if (m.t === 'simon' && J.fase === 'simonToca' && p.sim == null && J.simon.has(p) && m.n === d.n && Array.isArray(m.v) && m.v.length && m.v.length <= d.sec.length) {
    p.sim = m.v.length === d.sec.length && m.v.every((x, i) => x === d.sec[i]) ? 'bien' : 'mal'; if (p.sim === 'bien') { p.v = d.sec.length; p.simMs += rt; }
  }
  else if (m.t === 'patata' && J.fase === 'patata') {
    const x = J.patatas.find(x => x.p === p && !x.pum);
    if (!x || m.nq !== x.nq || T() < x.castigo - 300 || x.q.ops[m.v] === undefined) return;
    if (m.v === x.q.ok) { p.pases++; pasarPatata(x); } else nuevaPreguntaPatata(x, true);
  }
  else if (m.t === 'lanza' && J.fase === 'ruleta' && J.lanza.p === p) { J.lanza.ya = true; return; }
  else if (m.t === 'apuesta' && J.fase === 'apuesta' && [0, .25, .5, 1].includes(m.v)) p.apuesta = m.v;
  else if (m.t === 'reto' && J.fase === 'reto' && Number.isFinite(m.v)) {
    if (d.tipo === 'toques') { p.v = Math.max(p.v || 0, Math.min(m.v, 160)); return; }
    if (p.v != null) return;
    if (d.tipo === 'semaforo' && !d.verde && m.v !== -1) return;
    p.v = m.v;
  } else return;
  difundir();
}

const puedePulsar = p => !J.fuera.has(ent(p));

/* --- lo que ve cada móvil --- */
function vista(p) {
  const e = ent(p), d = J.d, f = J.fase;
  const yo = { nombre: p.nombre, b: p.bicho, pts: e ? e.pts : 0, puesto: e && (J.enJuego || J.fase === 'fin') ? puesto(e) : 0, eq: porEquipos() && e ? { i: e.i, nombre: e.nombre, color: e.color } : null };
  const v = { f, yo, ...(DEBUG && { debug: 1 }), ronda: J.ronda?.nombre, plato: J.plato, pausa: !!J.pausa };
  if (hayChat()) v.chat = 1; if (cfg.nivel === 'canalla') v.x = 1; if (d?.pulla) v.pulla = d.pulla;
  if (J.sinTele) Object.assign(v, vistaSinTele(p)); else if (cfg.enviar) v.env = 1;
  if (f === 'sala') Object.assign(v, { charla: J.charla?.frase ? [J.charla.frase, J.charla.dur, rematar(J.charla.frase), guasa(J.charla.frase)] : null, modo: cfg.modo, equipos: porEquipos() ? J.equipos.map(x => ({ nombre: x.nombre, color: x.color, n: jugadores().filter(q => q.eq === x.i).length })) : null });
  if (f === 'sala' && !J.reanuda && !hayVoto()) v.nivel = temaDe(cfg.nivel).slice(1);
  if (f === 'sala' && !J.reanuda && hayVoto()) { const n = votosTema(); v.temas = temasVoto().map(([id, nombre, color], i) => ({ id, nombre, color, n: n[i], mio: p.voto === id })); }
  if (f === 'tema') Object.assign(v, { nombre: d.nombre, color: d.color, votos: d.votos });
  if (f === 'intro') Object.assign(v, { titulo: d.titulo, texto: d.texto, frases: d.frases, tiempos: d.tiempos, remates: d.remates, resumen: d.resumen, risa: d.risa, guasa: d.guasa, telon: d.telon });
  if (f === 'pregunta') Object.assign(v, { n: d.n, texto: d.texto, ops: d.ops, mayoria: !!d.mayoria, yo: !!d.yo, r: p.r ? p.r.v : null, hielo: p.hielo && !p.r ? Math.max(0, (p.hielo - J.ini) / VEL) : 0, doble: !!p.doble, clip: d.clip, ...(d.audio && cfg.enviar && { mus: 1 }) });
  if (f === 'solucion') Object.assign(v, { n: d.n, pos: p.pos || 0, mayoria: !!d.mayoria, presen: !!d.yo, bien: p.r ? buena(d, p.r.v) : null, buena: textoBuena(d), gana: p.gana || 0, texto: d.texto, ops: d.ops, oks: d.mayoria ? d.buenas : [d.ok], r: p.r ? p.r.v : null, tension: d.tension / VEL });
  if (f === 'pulsa') Object.assign(v, { n: d.n, it: d.it, texto: d.texto, puede: puedePulsar(p), lee: { de: d.lee.de, ini: d.lee.ini, dur: d.lee.dur } });
  if (f === 'frase') Object.assign(v, { n: d.n, texto: d.texto, juez: p.juez, mano: p.mano, cambios: p.cambios, r: p.fin, sinjuez: !d.grupos[0].juez });
  if (f === 'jurado') { const g = d.grupos[p.grupo]; Object.assign(v, { n: d.n, texto: d.texto, juez: p.juez, r: g?.elegida ?? null, quien: g?.juez.nombre, finales: g?.ops.map(o => o.t) || [] }); }
  if (f === 'fraseRes') Object.assign(v, { n: d.n, nq: d.k, texto: d.texto, juez: d.g.juez?.nombre, ...(d.lee ? { lee: true, ganan: [] } : { final: d.g.final, ganan: d.g.ganan.map(x => x.nombre), mio: d.g.ganan.includes(p) }), grupo: d.grupos.length > 1 ? d.k + 1 : 0, tuyo: p.grupo === d.k });
  if (f.startsWith('letra')) Object.assign(v, vistaLetra(p, f, d));
  if (f === 'turno') Object.assign(v, { n: d.n, it: d.it, texto: d.texto, pct: d.pct, quien: d.quien, b: J.turno?.bicho, mio: J.turno === p, ops: J.turno === p || J.sinTele ? d.ops : null, malas: d.malas });
  if (f === 'patata') {
    const x = J.patatas.find(x => x.p === p && !x.pum);
    Object.assign(v, { n: d.n, pases: p.pases, pum: p.pum, nq: x ? x.nq : null });
    if (x) Object.assign(v, { texto: x.q.texto, ops: x.q.ops, fallo: x.fallo, globo: [(x.ini - J.ini) / VEL, (x.fin - x.ini) / VEL] });
  }
  if (f === 'ronca') { const s = p.saco ||= sacoNuevo(); Object.assign(v, { n: d.n, est: s.est, pts: s.pts, ruido: s.ruido, obj: s.obj, escudo: s.escudo, sabe: s.lupa ? d.aguante : null, min: AGUANTE[0], max: AGUANTE[1] }); }
  if (f === 'simonVe') Object.assign(v, { n: d.n, sec: d.sec, ritmo: d.ritmo / VEL, sal: d.sal / VEL, vivo: J.simon.has(p), hasta: p.v || 0, quedan: J.simon.size });
  if (f === 'simonToca') Object.assign(v, { n: d.n, sec: d.sec, vivo: J.simon.has(p), est: p.sim ?? null, hasta: p.v || 0, quedan: [...J.simon].filter(x => x.sim !== 'mal').length });
  if (f === 'roncaRes') Object.assign(v, { n: d.n, est: p.saco?.est, aguante: d.aguante, ruido: p.saco?.ruido || 0, gana: p.gana || 0 });
  if (f === 'parejas') Object.assign(v, { n: d.n, cartas: p.cartas, pares: d.pares });
  if (f === 'dibElige') Object.assign(v, { n: d.n, quien: d.quien, mio: J.dib.p === p, palabras: J.dib.p === p ? d.palabras.map(x => x[0]) : null });
  if (f === 'dibujo') {
    const mio = J.dib.p === p;
    Object.assign(v, { n: d.n, quien: d.quien, mio }, mio ? { palabra: J.dib.palabra, aciertan: jugadores().filter(q => q.r).length } : { pista: d.pista, bien: !!p.r, casi: !!p.casi, ult: p.ult, fallos: p.fallos });
  }
  if (f === 'dibRes') Object.assign(v, { n: d.n, quien: d.quien, mio: J.dib.p === p, palabra: d.palabra, gana: p.gana || 0, pos: p.pos || 0 });
  if (f === 'patataRes') Object.assign(v, { n: d.n, pases: p.pases, pum: p.pum, gana: p.gana || 0 });
  if (f === 'ataque') {
    const a = J.ataques.find(x => x.p === p);
    Object.assign(v, { n: d.n, quienes: J.ataques.map(x => x.p.nombre), mio: !!a && !a.hecho, hecho: !!a?.hecho, armas: d.armas,
      rey: !!J.rey, rivales: a && !a.hecho ? (J.rey ? [J.rey] : clasif().filter(x => x !== e)).map(x => ({ id: x.id, nombre: x.nombre, pts: x.pts, color: x.color })) : null });
  }
  if (f === 'ataqueRes') Object.assign(v, { n: d.n, sufre: d.lineas.filter(l => l.rival === e).map(l => ({ arma: l.arma, de: l.de, n: l.n })) });
  if (f === 'reto') Object.assign(v, { tipo: d.tipo, meta: d.meta, verde: d.verde, v: d.tipo === 'toques' ? null : p.v ?? null });
  if (f === 'retoRes') Object.assign(v, { tipo: d.tipo, gana: p.gana || 0, pos: d.orden.indexOf(p) + 1 });
  if (f === 'apuesta') Object.assign(v, { cat: d.cat, a: p.apuesta ?? null });
  if (f === 'ruleta' || f === 'giro' || f === 'giroRes') Object.assign(v, { quien: d.quien, motivo: d.motivo, mio: J.lanza.p === p, texto: d.texto, bueno: d.bueno });
  if (f === 'fin') Object.assign(v, { gana: e && puesto(e) === 1, adios: J.sinTele ? d.adios : '' });
  return v;
}
// Sin tele, cada móvil recibe también lo que saldría en la pantalla grande.
function vistaSinTele(p) {
  const d = J.d, f = J.fase, v = { st: true, env: cfg.enviar ? 1 : 0, solo: jugadores().length === 1 };
  const tabla = l => l.map(({ e, dif }) => ({ nombre: e.nombre, pts: e.pts, color: e.color, puesto: puesto(e), dif: dif || 0, yo: e === ent(p), foco: !!d.pulla && !!d.foco && d.foco === e.nombre, b: bichosDe(e) }));
  if (d.total > 1) v.paso2 = `${d.n} de ${d.total}`;
  if (f === 'dibRes') v.podio = d.podio;
  if (f === 'solucion') Object.assign(v, { podio: d.podio, votos: d.mayoria && !d.yo ? d.ops.map((o, i) => [o, d.cuenta[i]]) : null });
  if (f === 'patata' && !J.patatas.some(x => x.p === p && !x.pum)) v.tienen = J.patatas.filter(x => !x.pum).map(x => [x.p.nombre, (x.ini - J.ini) / VEL, (x.fin - x.ini) / VEL]);
  // Con mucha gente, solo el recuento: la lista no cabe y cambiaría a cada momento.
  if (f === 'ronca' && jugadores().length > 7) { const de = x => jugadores().filter(q => q !== p && (q.saco?.est || 'dentro') === x).length; v.resto = [de('dentro'), de('fuera'), de('pillado')]; }
  else if (f === 'ronca') v.gente = jugadores().filter(q => q !== p).map(q => [q.nombre, q.saco?.obj.length || 0, q.saco?.est || 'dentro']);
  if (f === 'roncaRes') v.mejores = d.orden.slice(0, 3).map(q => [q.nombre, q.gana + ' puntos']);
  if (f === 'patataRes') v.quemados = d.quemados.map(x => x.nombre);
  if (f === 'ataqueRes') v.lineas = d.lineas.map(l => `${l.de} ${l.arma === 'robar' ? `roba ${l.n} puntos a ${l.a}` : l.arma === 'congelar' ? `congela a ${l.a}` : l.arma === 'helado' ? 'está congelado y no puede robar' : 'dobla su próxima pregunta'}`);
  if (f === 'retoRes') v.mejores = d.orden.slice(0, 3).map(q => [q.nombre, valorReto(d.tipo, q.v, q)]);
  if (f === 'marcador') v.tabla = tabla(d.lista);
  if (f === 'fin') Object.assign(v, { tabla: tabla(d.lista.map(e => ({ e }))), ganan: d.ganan });
  if (f === 'ruleta' || f === 'giro' || f === 'giroRes') Object.assign(v, { segs: d.segs, angulo: d.angulo || 0 });
  return v;
}
const valorReto = (tipo, v, p) => tipo === 'simon' ? `${v} ${v === 1 ? 'color' : 'colores'}` : tipo === 'parejas' ? (v === p.pares ? (p.ms / 1000).toFixed(1).replace('.', ',') + ' s' : `${v} de ${p.pares} parejas`) : tipo === 'toques' ? v + ' toques' : tipo === 'crono' ? (v / 1000).toFixed(2).replace('.', ',') + ' s' : v + ' ms';
function enviarA(p, forzar) {
  const v = vista(p), clave = JSON.stringify(v);
  if (clave === p.clave && !forzar) return;
  if (clave !== p.clave) p.k = (p.k || 0) + 1;
  p.clave = clave;
  ganchos.enviar(p.id, { ...v, k: p.k, rem: Math.max(0, (J.fin - T()) / VEL), dur: J.dur / VEL, t: (T() - J.ini) / VEL });
}
function difundir() { jugadores().forEach(p => p.on && enviarA(p)); ganchos.cambio(); }
function fase(f, d = {}, ms = 0) {
  if ((f === 'sala' || f === 'config') && !J.reanuda && cfg.nivel === 'canalla') cfg.nivel = 'normal';
  J.fase = f; J.d = d; J.dur = ms; J.ini = T(); J.fin = J.ini + ms; J.nf = (J.nf || 0) + 1;
  difundir(); if (J.chatEspera?.length && !TAPA_CHAT.includes(f)) soltarChat();
}

/* --- el presentador entretiene mientras se llena la sala --- */
function charlar() {
  if (J.fase !== 'sala' || J.enJuego || !cfg.rondas.presentador || cfg.jugadores === 1) { J.charla = null; return; }
  const a = performance.now(), n = activos().length, vale = { tele: !J.sinTele, sinTele: !!J.sinTele, equipos: porEquipos() };
  const C = J.charla ||= { n, sig: a + 1200, hasta: 0, aviso: 0, cola: [], lleno: false };
  const di = f => { C.frase = f; C.ini = a; C.dur = durVoz(f); C.hasta = a + C.dur + (guasa(f) ? 2200 : 700); C.sig = C.hasta + 8000; ganchos.voz(f); difundir(); };
  if (n > C.n) C.aviso = a + 900;                  // si entran varios seguidos, un solo aviso
  C.n = n; const lleno = n >= cfg.jugadores; if (!lleno) C.lleno = false;
  if (lleno && !C.lleno) { if (a < C.hasta || ganchos.hablando()) return; C.lleno = true; C.aviso = 0; return di(unaDe([...(cfg.nivel === 'normal' ? [COMPLETO] : []), ...GUION[cfg.nivel].COMPLETO], 'COMPLETO')); }
  if (a < C.hasta || lleno || ganchos.hablando()) return;
  if (C.aviso && a > C.aviso) { C.aviso = 0; if (n > 1) return di(YA_SOMOS(n, cfg.jugadores - n)); }
  if (a > C.sig) {
    if (!C.cola.length) { const l = esperaDe().filter(f => !f.si || vale[f.si]).map(f => f.f || f); const vota = hayVoto() ? [VOTAD] : []; C.cola = C.frase ? barajar([...vota, ...l]) : [...(n ? [] : [unaDe([...(cfg.nivel === 'normal' ? [INVITA] : []), ...GUION[cfg.nivel].INVITA], 'INVITA')]), l[0], ...vota, ...barajar(l.slice(1))]; }
    C.vez = (C.vez || 0) + 1; di(C.vez > 1 && C.vez % 2 === 0 ? chascarrillo() : C.cola.shift());      // un aviso, un chiste
  }
}

// Saca un chiste sin repetir hasta que salgan todos, también entre partidas.
function chascarrillo() {
  // Una vez por partida, seguro, se queja de cómo lo han dibujado
  if (J.enJuego && !J.mono && ((J.nChiste = (J.nChiste || 0) + 1) > 2 || Math.random() < .3)) { J.mono = true; const l = delModo('MONIGOTE').filter(x => x !== J.monoUlt); return J.monoUlt = l[Math.floor(Math.random() * l.length)]; }
  let ya = []; try { ya = JSON.parse(localStorage.getItem('pya_chistes')) || []; } catch {}
  const todos = delModo('CHISTES'); let l = todos.filter(c => !ya.includes(claveVoz(c))); if (!l.length) { l = todos; ya = ya.filter(k => !todos.some(c => claveVoz(c) === k)); }
  const c = l[Math.floor(Math.random() * l.length)];
  try { localStorage.setItem('pya_chistes', JSON.stringify([...ya, claveVoz(c)])); } catch {}
  return c;
}

/* --- rondas --- */
// Si en la tele hay vídeos propios, todas estas preguntas llevan uno. No se repite vídeo hasta que salgan todos, tampoco entre partidas.
function conVideo(n) {
  if (ganchos.sinVideo?.() !== false) return [];
  const por = new Map(); J.banco.forEach(q => { const id = q.clip && VideosPi.cual(q.p); if (id) por.has(id) ? por.get(id).push(q) : por.set(id, [q]); });
  let ya = []; try { ya = JSON.parse(localStorage.getItem('vuzz_vistos')) || []; } catch {}
  // Un vídeo que ya ha salido no vuelve hasta que han salido todos: se apunta en J.usadas, que se guarda con la partida. Si se acaban, vuelve la mitad más antigua.
  const usado = id => J.usadas.has('v:' + id); if ([...por.keys()].filter(id => !usado(id)).length < n) { const v = [...por.keys()].filter(usado).sort((a, b) => ya.indexOf(a) - ya.indexOf(b)); v.slice(0, Math.ceil(v.length / 2)).forEach(id => J.usadas.delete('v:' + id)); }
  const quedan = [...por.keys()].filter(id => !usado(id)), toca = ganchos.ordenaVideos([...barajar(quedan.filter(id => !ya.includes(id))), ...ya.filter(id => quedan.includes(id))], n).slice(0, n); toca.forEach(id => J.usadas.add('v:' + id));
  try { localStorage.setItem('vuzz_vistos', JSON.stringify([...ya.filter(id => !toca.includes(id)), ...toca])); } catch {}
  return toca.map(id => { const l = por.get(id), libres = l.filter(q => !J.usadas.has(q.p)); return barajar(libres.length ? libres : l)[0]; });
}
// conClip: de las preguntas con vídeo o animación, más o menos una de cada tres; en las demás pruebas no salen.
function sacar(n, conClip = false) {
  const bolsa = J.banco.filter(q => !q.clip); let libres = bolsa.filter(q => !J.usadas.has(q.p));
  if (libres.length < n) { bolsa.forEach(q => J.usadas.delete(q.p)); libres = bolsa; }
  const clips = conClip ? J.banco.filter(q => q.clip && q.clip !== 'video') : []; let nuevos = clips.filter(q => !J.usadas.has(q.p)); if (nuevos.length < n) { clips.forEach(q => J.usadas.delete(q.p)); nuevos = clips; }
  const vistos = new Set(), kama = conClip && n > 2 && (conVideoHay() || Math.random() < .5) ? barajar(clips.filter(q => q.cat === 'Kamasutra' && !J.usadas.has(q.p) && !VideosPi.cual(q.p))).slice(0, 1) : [],      // con vídeos cargados, una de cada tanda es del Kamasutra dibujado; sin ellos, en la mitad de las tandas
    suyos = conClip ? [...conVideo(cfg.nivel === 'canalla' ? n - kama.length : Math.ceil(n * .5)), ...kama] : [], van = [...suyos, ...barajar(nuevos).filter(q => !suyos.includes(q) && !vistos.has(q.clip.split('.')[0]) && vistos.add(q.clip.split('.')[0])).slice(0, Math.max(0, Math.ceil(n * .4) - suyos.length))], l = ganchos.ordenaTanda(barajar([...van, ...barajar(libres).slice(0, n - van.length)])); ganchos.prepara(l.flatMap(q => [q.p, `La respuesta es ${q.ok}.`]));
  return l.map(q => {
    J.usadas.add(q.p);
    const ops = barajar([q.ok, ...q.mal]);
    return { cat: q.cat, texto: q.p, ops, ok: ops.indexOf(q.ok), clip: q.clip };
  });
}
async function preguntasMusica(n) {
  // Primero las que aún no han sonado en este aparato.
  let ya = []; try { ya = JSON.parse(localStorage.getItem('pya_sonadas')) || []; } catch {}
  const nuevas = barajar(J.canciones.filter(c => !ya.includes(c.id))), cola = [...nuevas, ...barajar(J.canciones.filter(c => ya.includes(c.id)))], toca = []; let mal = 0;
  cola.splice(0, nuevas.length, ...nuevas.filter(c => c.oida), ...nuevas.filter(c => !c.oida));      // antes, las que ya están cargadas
  cola.splice(0, cola.length, ...ganchos.ordenaMusica(cola));
  for (const c of cola) { if (toca.length === n || mal > 3) break; if (await Canciones.lista(c)) toca.push(c); else { mal++; J.canciones = J.canciones.filter(x => x !== c); } }      // las que no suenen se cambian por otra
  try { localStorage.setItem('pya_sonadas', JSON.stringify(nuevas.length <= n ? toca.filter(c => !nuevas.includes(c)).map(c => c.id) : [...ya, ...toca.map(c => c.id)])); } catch {}
  return toca.map(c => {
    const ops = barajar([c, ...Canciones.falsas(c, J.canciones)]).map(x => x.nombre);
    return { cat: 'Música', texto: '¿Qué canción está sonando?', ops, ok: ops.indexOf(c.nombre), audio: c };
  });
}
// El presentador explica la prueba frase a frase. Sin él, salen las mismas reglas escritas.
const ritmo = () => cfg.voz ? 1 : VEL;       // sin voz no hay que esperar a que se lea: la velocidad de las pruebas también acorta los textos
const durVoz = t => ((typeof VOCES !== 'undefined' && VOCES[claveVoz(t)] * 10) || 900 + t.length * 62) / ritmo();
const PAUSA = 1150;                          // silencio entre frase y frase, para que dé tiempo a entenderlas
const rematar = (f, dicha = f) => { const x = typeof REMATE !== 'undefined' && REMATE[claveVoz(dicha)]; return x ? [x[0] + f.length - dicha.length, x[1] * 10 / ritmo()] : 0; };      // letra y milisegundo en que empieza el remate de un chiste
const guasa = f => delModo('CHISTES').includes(f) || delModo('MONIGOTE').includes(f), callado = (f, ríe) => (PAUSA + (ríe || guasa(f) ? 1500 : 0)) / ritmo();      // tras un chiste se ríe
const duraEscena = (f, ríe) => 1000 + f.reduce((a, x) => a + durVoz(x) + callado(x, ríe), 0) + 500;
// Espera a que la voz empiece a sonar y retrasa la escena lo mismo, para que boca, bocadillo y risa vayan con ella en todas las pantallas.
async function alCompas() {
  const a = T(), nf = J.nf; if (!ganchos.hablando() || ganchos.sonando()) return;
  await espera(4000 * VEL, () => J.saltar || !ganchos.hablando() || ganchos.sonando());
  const d = T() - a; if (J.saltar || nf !== J.nf || d < 60 * VEL) return; J.ini += d; J.fin += d; jugadores().forEach(p => p.on && enviarA(p, true));
}
// escritas: lo que pone el bocadillo; dichas: lo que se oye (igual, pero sin nombres de jugadores)
async function escena(titulo, escritas, dichas = escritas, resumen = null, telon = false) {
  const ríe = titulo === '¿Cómo vais?'; let t = 1000 + (telon ? TELON : 0); const tiempos = dichas.map(f => { const i = t, d = durVoz(f); t += d + callado(f, ríe); return [i, i + d]; });
  J.saltar = false; fase('intro', { titulo, frases: escritas, tiempos, remates: escritas.map((f, i) => rematar(f, dichas[i])), resumen, telon, guasa: guasa(dichas[0]) ? 1 : ríe ? 9 : 0 }, (duraEscena(dichas, ríe) + (telon ? TELON : 0)) * VEL);
  ganchos.prepara(dichas);
  for (const [i, f] of dichas.entries()) {
    await espera(tiempos[i][0] * VEL - (T() - J.ini), () => J.saltar); if (J.saltar) break;
    if (i && ganchos.hablando()) {             // la anterior empezó tarde: se retrasa todo lo que haga falta
      const a = T(); await acabarVoz(); if (J.saltar) break; await espera(400 * VEL, () => J.saltar);
      J.ini += T() - a; J.fin += T() - a; jugadores().forEach(p => p.on && enviarA(p, true));
    }
    ganchos.voz(f); await alCompas();
  }
  await espera(J.fin - T(), () => J.saltar); await acabarVoz(); if (J.saltar) ganchos.voz('');
}
// Después de la clasificación, una o dos bromas según cómo haya ido la prueba.
function broma(tipo) {
  const ya = (J.bromas ||= {})[tipo] ||= []; const todos = delModo('COMENTARIOS')[tipo]; let l = todos.filter(x => !ya.includes(x));
  if (!l.length) { ya.length = 0; l = todos; }
  const x = barajar(l)[0]; ya.push(x); return x;
}
// El presentador se ríe: de quien corta la pregunta y falla, o al robar puntos en su duelo.
async function burla(tipo, titulo) {
  if (!cfg.rondas.presentador) return;
  const x = broma(tipo), d = durVoz(x), ini = 0;
  J.saltar = false; ganchos.voz(x); fase('intro', { titulo, frases: [x], tiempos: [[ini, ini + d]], remates: [rematar(x)], risa: true }, (ini + d + 2400) * VEL); await alCompas();
  await espera(J.fin - T(), () => J.saltar); await acabarVoz(); if (J.saltar) ganchos.voz('');
}
async function comentar(quedan) {
  if (!cfg.rondas.presentador || !quedan) return;
  const dichas = [], escritas = [], di = (tipo, para) => { const x = broma(tipo); dichas.push(x); escritas.push(para ? `${para}: ${x[0].toLowerCase() + x.slice(1)}` : x); };
  const gente = jugadores().filter(p => p.on), si = gente.reduce((a, p) => a + (p.bienR || 0), 0), no = gente.reduce((a, p) => a + (p.malR || 0), 0), total = si + no;
  const torpe = barajar(gente.filter(p => p.malR >= 3 && p.malR > (p.bienR || 0))).sort((a, b) => b.malR - a.malR)[0];
  if (gente.length > 1) { if (total >= 6 && si / total < .3) di('desastre'); else if (total >= 6 && si / total > .8) di('bien'); else if (torpe && torpe !== J.picado) { di('fallos', torpe.nombre); J.picado = torpe; } }
  if (!dichas.some(x => delModo('COMENTARIOS').fallos.includes(x))) J.picado = null;
  if (dichas.length) { J.ronda = { nombre: '¿Cómo vais?' }; await escena('¿Cómo vais?', escritas, dichas); }
}
async function intro(id) {
  const R = REGLAS[id], solo = jugadores().length === 1, frases = id === 'bienvenida' && cfg.rondas.presentador ? bienvenida(solo) : reglasDe(id, solo), nombre = nombreDe(id, solo);
  J.ronda = { nombre }; J.plato = id === 'bienvenida' ? 'base' : id; J.saltar = false; ganchos.sonido('ronda');
  if (cfg.rondas.presentador) {
    if (!['bienvenida', 'ultima', 'crono', 'semaforo'].includes(id)) frases.unshift(chascarrillo());     // rompe el hielo antes de las reglas
    return escena(nombre, frases, frases, (solo || id === 'letra' && pocos()) && R.cs || R.c, id !== 'bienvenida');
  }
  const texto = frases.join(' '); ganchos.voz(`${nombre}. ${texto}`);
  fase('intro', { titulo: nombre, texto, telon: true }, TIEMPO.intro + TELON); await espera(TIEMPO.intro + TELON, () => J.saltar); if (J.saltar) ganchos.voz('');
}
// La prueba ya se explicó antes: una frase y a jugar.
async function vuelta(id) {
  const x = barajar((PRESENTA[cfg.nivel]?.VUELVE || VUELVE)[id])[0], nombre = nombreDe(id, jugadores().length === 1);
  J.ronda = { nombre }; J.plato = id; J.saltar = false; ganchos.sonido('ronda');
  if (cfg.rondas.presentador) return escena(nombre, [x], [x], null, true);
  ganchos.voz(x); fase('intro', { titulo: nombre, texto: x, telon: true }, 2800 + TELON); await espera(2800 + TELON, () => J.saltar); await acabarVoz(); if (J.saltar) ganchos.voz('');
}
// La clasificación sale después de cada prueba. El presentador comenta lo que más llame la atención, y esa fila se resalta.
function comentaTabla(lista, quedan) {
  const v = id => [id, null], l = lista.map(x => x.e), uno = l[0], antes = e => 1 + l.filter(o => (o.ini || 0) > (e.ini || 0)).length, primera = !l.some(e => e.ini);
  if (jugadores().length === 1) return v('solo');
  if (!lista.some(x => x.dif)) return v('nada');
  const cima = l.filter(e => e.pts === uno.pts), cola = l.at(-1), salto = Math.max(2, Math.round(l.length / 5)), dif = uno.pts - l[1].pts, fuertes = [], otras = [];
  if (primera) return v('primera');
  if (cima.length > 1) fuertes.push(v('empate')); else if (antes(uno) > 1) return ['lider', uno];
  const mueve = l.map(e => [antes(e) - puesto(e), e]).sort((a, b) => b[0] - a[0]);
  if (mueve[0][0] >= salto) fuertes.push(['remonta', mueve[0][1]]); if (mueve.at(-1)[0] <= -salto) fuertes.push(['cae', mueve.at(-1)[1]]);
  if (quedan && quedan <= 2 && !J.recta) { J.recta = true; fuertes.unshift(v('recta')); }
  if (cima.length === 1) { otras.push(['sigue', uno]); if (uno.pts > 300 && dif <= 60) otras.push(['igualado', l[1]]); else if (dif > 500) otras.push(['escapado', uno]); }
  if (l[0].pts > cola.pts && l.filter(e => e.pts === cola.pts).length === 1) otras.push(['ultimo', cola]);
  const nuevo = x => x.filter(y => y[0] !== J.dijo); return fuertes.find(x => x[0] === 'recta') || barajar(nuevo(fuertes))[0] || barajar(nuevo(otras))[0] || fuertes[0] || otras[0];
}
async function marcador(quedan, descanso = false) {
  const lista = clasif().map(e => ({ e, dif: e.pts - e.ini })); J.plato = 'base'; J.ronda = { nombre: 'Clasificación' };
  const [tipo, foco] = cfg.rondas.presentador ? comentaTabla(lista, quedan) : [], frase = tipo ? broma(tipo) : '', nombra = lista.length > 1 && (!frase || ['lider', 'primera'].includes(tipo)); J.dijo = tipo;
  const texto = foco ? `${foco.nombre}: ${frase[0].toLowerCase() + frase.slice(1)}` : frase, dura = Math.max(6000, frase ? 2600 + durVoz(frase) + 1600 : 0) * VEL;
  if (frase) ganchos.prepara([frase]);
  fase('marcador', { lista, foco: foco?.nombre || '' }, dura); J.saltar = false;
  if (nombra) ganchos.voz(`En cabeza, ${lista[0].e.nombre}.`);
  if (frase) { await espera(2600 * VEL); await acabarVoz(); J.d.pulla = texto; difundir(); ganchos.voz(frase); await espera((durVoz(frase) + 1600) * VEL); }
  await espera(J.fin - T()); await acabarVoz();
  if (descanso) { await comentar(quedan); cerrarRonda(); } else entidades().forEach(e => { e.ini = e.pts; });
}
function cerrarRonda() { entidades().forEach(e => { e.ini = e.pts; }); jugadores().forEach(p => { p.aporta = p.bienR = p.malR = 0; }); }

/* --- ruleta: 5 casillas buenas y 10 malas --- */
function casillas(quedaTest) {
  const B = (id, t) => ({ id, t, b: 1 }), M = (id, t) => ({ id, t, b: 0 }), rivales = entidades().length > 1;
  const c = [
    B('mas300', '+300'), M('bancarrota', 'Bancarrota'), M('azar150', '150 al azar'),
    B('roba', 'Roba 150'), M('reparte', 'Reparte todo'), M('ultimo100', '100 al último'),
    quedaTest ? B('doble', 'Doble') : B('mas200', '+200'), M('cambiazo', 'Cambiazo'), M('rivales50', 'Rivales +50'),
    B('otra', 'Tira otra vez'), M('mitad', 'Reparte mitad'), M('lider150', '150 al mejor'),
    B('mas150', '+150'), M('mitadAzar', 'Mitad al azar'), M('rivales100', 'Rivales +100')
  ];
  if (rivales) return c;
  let k = 0; const restas = [50, 100, 150, 200, 100];          // en solitario no hay a quién dar puntos
  return c.map(x => { if (x.id === 'roba') return B('mas100', '+100'); if (x.b || x.id === 'bancarrota') return x; const r = restas[k++ % 5]; return M('menos' + r, '−' + r); });
}
function aplicarCasilla(p, c) {
  const e = ent(p), n = e.nombre, otros = clasif().filter(x => x !== e), s = porEquipos(), v = (uno, varios) => s ? varios : uno;
  const suma = x => { const antes = e.pts; sumar(e, x); const r = e.pts - antes; return r ? `${n}: ${r > 0 ? '+' : '−'}${Math.abs(r)} puntos` : `${n} no ${v('tiene', 'tienen')} puntos que perder`; };
  const fijo = c.id.match(/^(mas|menos)(\d+)$/);
  if (fijo) return suma((fijo[1] === 'mas' ? 1 : -1) * fijo[2]);
  if (c.id === 'doble') { e.doble = true; return `${n}: su próxima pregunta tipo test vale el doble`; }
  if (c.id === 'otra') return `${p.nombre} vuelve a lanzar`;
  if (c.id === 'roba') { const r = otros[0], x = Math.min(150, r.pts); sumar(r, -x); sumar(e, x); return `${n} ${v('roba', 'roban')} ${x} puntos a ${r.nombre}`; }
  const extra = c.id.match(/^rivales(\d+)$/);
  if (extra) { otros.forEach(r => sumar(r, +extra[1])); return `Todos salvo ${n} ganan ${extra[1]} puntos`; }
  const ultimo = otros.at(-1);
  if (c.id === 'cambiazo') {
    if (e.pts <= ultimo.pts) return `${n} ya ${v('va', 'van')} en última posición: no hay cambio`;
    const x = e.pts; e.pts = ultimo.pts; ultimo.pts = x;
    return `${n} ${v('cambia', 'cambian')} sus ${x} puntos por los ${e.pts} de ${ultimo.nombre}`;
  }
  if (!e.pts) return `${n} no ${v('tiene', 'tienen')} puntos que perder`;
  if (c.id === 'bancarrota') { const x = e.pts; e.pts = 0; return `${n} ${v('pierde', 'pierden')} sus ${x} puntos`; }
  if (c.id === 'reparte' || c.id === 'mitad') {
    const x = c.id === 'mitad' ? Math.round(e.pts / 2) : e.pts, toca = Math.round(x / otros.length);
    sumar(e, -x); otros.forEach(r => sumar(r, toca));
    return `${n} ${v('reparte', 'reparten')} ${x} puntos: ${toca} para cada rival`;
  }
  const r = c.id === 'ultimo100' ? ultimo : c.id === 'lider150' ? otros[0] : barajar(otros)[0];
  const x = c.id === 'mitadAzar' ? Math.round(e.pts / 2) : Math.min(+c.id.match(/\d+/)[0], e.pts);
  sumar(e, -x); sumar(r, x); return `${n} ${v('da', 'dan')} ${x} puntos a ${r.nombre}`;
}
// Ruleta con trampa: quien va en cabeza tiene la suerte normal (5 buenas de 15) y, cuanto más atrás se va, más premios: hasta 3 de cada 4 el último.
// La última tirada de la partida es limpia.
function eligeCasilla(p, segs, limpia) {
  const rivales = entidades().length - 1, x = limpia || rivales < 1 ? 0 : (puesto(ent(p)) - 1) / rivales, normal = segs.filter(s => s.b).length / segs.length;
  const buena = Math.random() < normal + (.75 - normal) * x, l = segs.map((s, i) => i).filter(i => !!segs[i].b === buena);
  return l[Math.floor(Math.random() * l.length)];
}
async function tirada(p, motivo, quedaTest, limpia = false) {
  p.tirado = true; J.lanza = { p, ya: false };
  const segs = casillas(quedaTest), i = eligeCasilla(p, segs, limpia);
  const d = { quien: p.nombre, color: ent(p).color, motivo, segs };
  ganchos.voz(jugadores().length === 1 ? jerga('Te toca la ruleta.') : `Lanza ${p.nombre}, ${motivo}.`);
  fase('ruleta', d, TIEMPO.ruleta);
  await espera(TIEMPO.ruleta, () => J.lanza.ya || !p.on);         // si no lanza, gira sola
  fase('giro', { ...d, angulo: 360 * 6 - (i + (Math.random() - .5) * .7) * 360 / segs.length }, TIEMPO.giro);
  const angulo = J.d.angulo;
  await espera(TIEMPO.giro + 300);
  const texto = aplicarCasilla(p, segs[i]), bueno = !!segs[i].b;
  ganchos.sonido(bueno ? 'bien' : 'mal'); ganchos.voz(texto.replace('−', 'menos '));
  fase('giroRes', { ...d, angulo, i, texto, bueno }, TIEMPO.giroRes); await espera(TIEMPO.giroRes);
  if (segs[i].id === 'otra') await tirada(p, 'otra vez', quedaTest, limpia);
}
// Cuántas tiradas tocan ahora: cada persona lanza una vez, al azar, y se reparten por igual entre los descansos que quedan.
// Como mucho tres seguidas, para no alargarlo. En solitario se lanza en cada descanso.
const TIRADAS_MAX = 3;
function tiradasAhora(descansos) {
  const n = activos().filter(p => !p.tirado).length; if (jugadores().length === 1) return 1;      // sin rivales, una en cada descanso
  J.cupo = (J.cupo || 0) + n / descansos; const k = Math.min(TIRADAS_MAX, n, descansos === 1 ? n : Math.floor(J.cupo + 1e-9)); J.cupo -= k; return k;
}
async function ruleta(descansos, quedaTest) {
  const k = tiradasAhora(descansos); if (!k) return cerrarRonda();
  if (!J.ruletaVista) { J.ruletaVista = true; await intro('ruleta'); }
  J.ronda = { nombre: nombreDe('ruleta') }; J.plato = 'ruleta';
  for (let i = 0; i < k; i++) { const [p] = barajar(jugadores().length === 1 ? jugadores() : activos().filter(p => !p.tirado)); if (!p) break; await tirada(p, 'por sorteo', quedaTest); }
  cerrarRonda();
}
// Última tirada: siempre la hay y la hace quien va ganando, aunque ya haya lanzado. Puede cambiar el resultado.
async function ruletaFinal() {
  await intro('ultima');
  J.ronda = { nombre: nombreDe('ultima') };
  const primero = barajar(clasif().filter(e => puesto(e) === 1))[0];
  const p = !porEquipos() ? primero : barajar(jugadores().filter(x => ent(x) === primero)).sort((a, b) => b.on - a.on || b.aciertos - a.aciertos)[0];
  await tirada(p, 'por ir en cabeza', false, true);
}
// Los niños tienen más tiempo, y las preguntas con vídeo también.
const tiempoPregunta = q => (cfg.nivel === 'peques' ? 25000 : TIEMPO.pregunta) + (q.clip ? 7000 : 0), tiempoElegir = () => cfg.nivel === 'peques' ? 14000 : TIEMPO.elegir;
async function preguntaTodos(q, n, total) {
  jugadores().forEach(p => {
    const e = ent(p); p.r = null; p.gana = 0;
    p.hielo = e.congelado ? T() + ESPERA_HIELO : 0; p.doble = !!e.doble;
  });
  entidades().forEach(e => { e.congelado = false; e.doble = false; });
  if (q.audio) ganchos.musica('suena', q.audio); else ganchos.voz(q.texto);
  // Un vídeo propio se ve 20 segundos con sonido, desde que acaba la lectura, aunque ya hayan respondido todos.
  // Las canciones, igual.
  const video = () => q.audio || q.clip && !ganchos.sinVideo?.() && VideosPi.cual(q.texto, true), minimo = ((q.audio ? 0 : durVoz(q.texto)) + 20500) * VEL;
  const dur = video() ? Math.max(tiempoPregunta(q), minimo + 1000 * VEL) : tiempoPregunta(q); fase('pregunta', { ...q, n, total }, dur);
  await espera(dur, () => activos().length && activos().every(p => p.r) && (T() - J.ini >= minimo || !video()));
  if (!activos().every(p => p.r)) await dormir(350);  // respuestas que venían de camino
  J.saltar = false; if (!q.audio) await acabarVoz();   // aunque ya hayan respondido todos, acaba de leer la pregunta
}
async function solucion(q, n, total, extra = {}) {
  const cuenta = q.ops.map((_, i) => jugadores().filter(p => p.r?.v === i).length);
  if (!q.mayoria && extra.pulsador == null) jugadores().forEach(p => { if (p.r) p.r.v === q.ok ? p.bienR = (p.bienR || 0) + 1 : p.malR = (p.malR || 0) + 1; });
  // Con el pulsador ya se sabe si ha acertado; en las demás, las luces dudan un momento antes de dar la respuesta.
  const tension = extra.pulsador == null ? TENSION : 0, toca = J.toca; J.toca = null; J.saltar = false;
  fase('solucion', { ...q, n, total, cuenta, tension, ...extra }, TIEMPO.solucion + tension);
  if (tension) { ganchos.sonido('tension'); await espera(tension); }
  if (toca) ganchos.sonido(toca);
  ganchos.voz(q.yo ? `Yo diría: ${q.ops[q.buenas[0]]}.` : q.mayoria ? (q.buenas.length ? `La mayoría dice: ${q.buenas.map(i => q.ops[i]).join(' y ')}.` : jerga('Nadie ha respondido.')) : q.entero || `La respuesta es ${q.ops[q.ok]}.`);
  const pulla = !q.mayoria && Math.random() < .8 && cfg.rondas.presentador && (extra.pulsador == null ? remate(cuenta[q.ok], activos().length) : remate(extra.podio?.length ? 1 : 0, Math.min(2, activos().length)));
  if (pulla) {
    ganchos.prepara([pulla]); await espera(1300 * VEL); await acabarVoz(); if (!J.saltar) { J.d.pulla = pulla; difundir(); ganchos.voz(pulla); }
    await espera(Math.max(durVoz(pulla) * VEL + 500, TIEMPO.solucion - 2500));
  } else await espera(TIEMPO.solucion);
  await acabarVoz(); ganchos.musica('para');
}
// Todos los que aciertan puntúan según el orden: 200 el primero, y baja puesto a puesto hasta 50.
// En «La mayoría» puede haber varias respuestas buenas (empate); en el resto, solo una.
const buena = (q, v) => q.mayoria ? (q.buenas || []).includes(v) : v === q.ok;
const textoBuena = q => q.mayoria ? (q.buenas || []).map(i => q.ops[i]).join(' / ') : q.ops[q.ok];
const acertantes = q => jugadores().filter(p => p.r && buena(q, p.r.v)).sort((a, b) => a.r.rt - b.r.rt);
const podio = q => acertantes(q).slice(0, 3).map(p => p.nombre);
function porOrden(q) {
  const pts = new Map(), n = Math.max(2, jugadores().length), solo = jugadores().length === 1;
  jugadores().forEach(p => { p.pos = 0; });
  acertantes(q).forEach((p, i) => { p.aciertos++; p.pos = i + 1; pts.set(p, (200 - 150 * (solo ? Math.min(1, p.r.rt / tiempoPregunta(q)) : i / (n - 1))) * (p.doble ? 2 : 1)); });
  return pts;
}
function puntuar(q) { const pts = porOrden(q); repartir(pts); J.toca = pts.size ? 'bien' : 'mal'; }
async function rondaTest(lista) {
  for (const [i, q] of lista.entries()) {
    await preguntaTodos(q, i + 1, lista.length); puntuar(q);
    await solucion(q, i + 1, lista.length, { podio: podio(q) });
  }
}
// El primero que pulsa bloquea a los demás. Si falla, rebote: pulsan los que quedan, por menos puntos.
const PREMIO_PULSADOR = [200, 150, 100];
async function rondaPulsador(lista) {
  const solo = jugadores().length === 1;
  for (const [i, q] of lista.entries()) {
    const base = { cat: q.cat, texto: q.texto, n: i + 1, total: lista.length }, malas = [], dur = durVoz(q.texto); let acierta = null, leida = 0;
    J.fuera = new Set(); jugadores().forEach(p => { p.gana = 0; p.pos = 0; p.r = null; p.doble = false; });
    for (let it = 0; it < PREMIO_PULSADOR.length && !acierta; it++) {
      if (it && !activos().some(puedePulsar)) break;
      J.pulsan = []; J.turno = null; J.turnoR = null; J.sabe = q.ok; ganchos.voz(it ? jerga('¡Rebote!') : q.texto);
      // En el rebote la voz sigue por donde se cortó.
      const lee = { de: leida, ini: it ? durVoz(jerga('¡Rebote!')) + 500 : 200, dur }, falta = (1 - leida) * dur, ms = it ? 9000 + falta * VEL : TIEMPO.pulsa; let sigue = it && leida < 1;
      fase('pulsa', { ...base, it, malas: [...malas], ops: it ? q.ops : null, premio: PREMIO_PULSADOR[it], lee }, ms);
      await espera(ms, () => { if (sigue && !J.pulsan.length && (T() - J.ini) / VEL >= lee.ini) { sigue = false; ganchos.voz(q.texto, leida * dur); } return J.pulsan.length; }); if (!J.pulsan.length) await dormir(300);
      if (!J.pulsan.length) break;
      await dormir(250);                              // margen para comparar pulsaciones casi simultáneas
      const { p, rt } = J.pulsan.sort((a, b) => a.rt - b.rt)[0], e = ent(p); J.turno = p; leida = lee.tope ?? 1;
      const pct = leida < 1 ? Math.min(99, Math.round(leida * 100)) : 100;      // pregunta y respuestas se cortan en el mismo punto
      fase('turno', { ...base, texto: cortar(q.texto, leida), pct, it, ops: q.ops.map(o => cortar(o, leida)), malas: [...malas], quien: p.nombre, color: e.color }, tiempoElegir());
      await espera(tiempoElegir(), () => J.turnoR != null); if (J.turnoR == null) await dormir(350);
      const bien = J.turnoR === q.ok, v = !bien ? -50 : solo ? Math.round(200 - 150 * Math.min(1, rt / TIEMPO.pulsa)) : PREMIO_PULSADOR[it];
      p.gana += v; p.aporta = (p.aporta || 0) + v; sumar(e, v);
      p[bien ? 'bienR' : 'malR'] = (p[bien ? 'bienR' : 'malR'] || 0) + 1;
      if (bien) { acierta = p; p.aciertos++; p.pos = 1; ganchos.sonido('bien'); }
      else { if (J.turnoR != null) malas.push(J.turnoR); J.fuera.add(e); ganchos.sonido('mal'); await espera(900); if (leida < 1) await burla('prisas', `¡Ay, ${p.nombre}!`); }
    }
    await solucion(q, i + 1, lista.length, { podio: acierta ? [acierta.nombre] : [], pulsador: acierta ? `Acierta ${acierta.nombre}: +${acierta.gana}` : 'Nadie ha acertado' });
  }
}
const pocos = () => activos().length < 3;
const gusto = o => parseInt(claveVoz(o.p), 36) % o.ops.length;      // el presentador siempre piensa lo mismo
async function rondaMayoria(n) {
  let libres = J.opiniones.filter(q => !J.usadas.has(q.p));
  if (libres.length < n) { J.opiniones.forEach(q => J.usadas.delete(q.p)); libres = J.opiniones; }
  const lista = barajar(libres).slice(0, n), yo = pocos();      // con una o dos personas no hay mayoría: se adivina lo que diría el presentador
  for (const [i, o] of lista.entries()) {
    J.usadas.add(o.p);
    const q = { cat: 'Opinión', texto: o.p, ops: o.ops, mayoria: true, yo, buenas: [] };
    await preguntaTodos(q, i + 1, lista.length);
    const votos = q.ops.map((_, v) => jugadores().filter(p => p.r?.v === v).length), max = Math.max(...votos);
    if (yo) q.buenas = [gusto(o)]; else if (max) q.buenas = votos.flatMap((x, v) => x === max ? [v] : []);
    puntuar(q); await solucion(q, i + 1, lista.length, { podio: podio(q) });
  }
}

/* --- patata caliente --- */
function preguntaRapida() {
  if (Math.random() < .35) {           // cálculo mental
    const peque = cfg.nivel === 'peques', r = n => 2 + Math.floor(Math.random() * (peque ? n / 2 : n)), t = Math.floor(Math.random() * 3);
    let a = r(8), b = r(8), v = a * b, texto = `${a} × ${b}`;
    if (t === 1) { a = r(45); b = r(45); v = a + b; texto = `${a} + ${b}`; }
    if (t === 2) { b = r(30); a = b + r(40); v = a - b; texto = `${a} − ${b}`; }
    const falsas = barajar([v + 1, v - 1, v + 10, v + 2, v - 2].filter(x => x > 0)).slice(0, 2);
    const ops = barajar([v, ...falsas]); return { texto: `¿Cuánto es ${texto}?`, ops: ops.map(String), ok: ops.indexOf(v) };
  }
  let libres = J.banco.filter(q => !q.clip && !J.usadas.has(q.p) && !J.patUsadas.has(q.p));
  if (!libres.length) { J.patUsadas.clear(); libres = J.banco.filter(q => !q.clip); }
  const q = libres[Math.floor(Math.random() * libres.length)]; J.patUsadas.add(q.p);
  const ops = barajar([q.ok, ...barajar(q.mal).slice(0, 2)]);
  return { texto: q.p, ops, ok: ops.indexOf(q.ok) };
}
function nuevaPreguntaPatata(x, fallo) { x.q = preguntaRapida(); x.nq = ++J.nqPatata; x.fallo = !!fallo; x.castigo = fallo ? T() + 1500 : 0; }
function pasarPatata(x) {
  const de = x.p, ocupados = new Set(J.patatas.filter(y => !y.pum).map(y => y.p));
  let cand = activos().filter(p => p !== de && !p.pum && !ocupados.has(p));
  if (porEquipos()) { const otros = cand.filter(p => !de || p.eq !== de.eq); if (otros.length) cand = otros; }
  // Va a quien menos veces la ha tenido, para que juegue todo el mundo.
  const min = Math.min(...cand.map(p => p.recibe));
  const a = barajar(cand.filter(p => p.recibe === min))[0] || de;
  a.recibe++; x.p = a; x.desde = T(); nuevaPreguntaPatata(x, false);
  if (de && de !== a) ganchos.sonido('pasa');
}
// Cuanta más gente, más tarda en explotar: 27 s con 2 jugadores, 41 s con 10 y 72 s con 28.
const duraGlobo = n => n === 1 ? 45000 : Math.min(75000, 24000 + 1700 * n);
async function rondaPatata(tandas) {
  J.patUsadas ||= new Set(); J.nqPatata ||= 0;
  for (let t = 1; t <= tandas; t++) {
    const solo = jugadores().length === 1;
    if (!await hayGente(1)) break;
    jugadores().forEach(p => { p.pases = 0; p.recibe = 0; p.pum = false; p.gana = 0; });
    J.patatas = [];
    const cuantas = Math.max(1, Math.min(6, Math.round(activos().length / 7)));
    for (let i = 0; i < cuantas; i++) {
      const dura = duraGlobo(activos().length) * (.85 + Math.random() * .3);
      const x = { p: null, pum: false, ini: T(), fin: T() + dura }; pasarPatata(x); J.patatas.push(x);
    }
    ganchos.voz(solo ? jerga('¡Contrarreloj!') : cuantas > 1 ? `¡${cuantas} globos a la vez!` : jerga('¡Patata caliente!'));
    fase('patata', { n: t, total: tandas });
    let tic = 0;
    await espera(90000, () => {
      const a = T();
      if (a - tic > 600) { tic = a; ganchos.sonido('tic'); }
      for (const x of J.patatas) {
        if (x.pum) continue;
        if (!x.p.on && a - x.desde > 1000) { pasarPatata(x); difundir(); }
        if (a >= x.fin && a - x.desde > 3000) { x.pum = true; x.p.pum = true; ganchos.sonido('pum'); difundir(); }   // 3 s de margen a quien la acaba de recibir
      }
      return J.patatas.every(x => x.pum);
    });
    await espera(1500);
    const pts = new Map(jugadores().filter(p => p.pases || p.pum).map(p => [p, p.pases * 50 - (p.pum && !solo ? 150 : 0)]));
    repartir(pts);
    const quemados = J.patatas.filter(x => x.pum).map(x => x.p), top = jugadores().filter(p => p.pases).sort((a, b) => b.pases - a.pases).slice(0, 3);
    ganchos.voz(solo ? `${jugadores()[0].pases} aciertos.` : `Se queman ${quemados.map(p => p.nombre).join(', ')}.`);
    fase('patataRes', { n: t, total: tandas, quemados, top }, TIEMPO.patataRes); await espera(TIEMPO.patataRes); await acabarVoz();
  }
}
/* --- Don Ronquido: coger objetos junto a un monstruo dormido sin hacer demasiado ruido ---
   El aguante es secreto y el mismo para todos. Cada jugador roba a su ritmo y decide cuándo salir. */
const RONQUIDOS = { corta: 2, normal: 3, larga: 4 };      // noches
const AGUANTE = [10, 22];
const sacoNuevo = () => ({ est: 'dentro', pts: 0, ruido: 0, obj: [], escudo: false, lupa: false });
function robar(p, m) {                       // devuelve si ha cambiado algo
  const s = p.saco ||= sacoNuevo(), d = J.d;
  if (s.est !== 'dentro' || m.n !== s.obj.length) return false;      // m.n evita que un toque repetido cuente dos veces
  if (m.v === 'sale') { if (!s.obj.length) return false; s.est = 'fuera'; return true; }
  if (m.v !== 'coge') return false;
  const raros = [ZAPATILLAS, !s.escudo && PELUCHE, !s.lupa && LUPA].filter(x => x !== false), normales = OBJETOS.map((_, i) => i).filter(i => OBJETOS[i][2] && i !== s.obj.at(-1));      // no se acaban: pueden repetirse, pero no dos seguidas
  const i = s.obj.length && Math.random() < .16 ? barajar(raros)[0] : barajar(normales)[0], [, , pts, ruido] = OBJETOS[i];
  s.obj.push(i); s.pts += pts; s.ruido = Math.max(0, s.ruido + ruido);
  if (i === PELUCHE) s.escudo = true; if (i === LUPA) s.lupa = true;
  if (s.ruido >= d.aguante) {
    if (s.escudo) { s.escudo = false; s.ruido = Math.max(0, d.aguante - 4); s.obj.push(NANA); }      // el peluche lo vuelve a dormir una vez
    else { s.est = 'pillado'; d.susto = T(); d.quien = p.nombre; if (p.id !== J.anfitrion) ganchos.sonido('gruñe');      // a quien juega en este mismo aparato ya le ruge su pantalla
      return true; }
  }
  return true;
}
async function rondaRonca(noches) {
  for (let n = 1; n <= noches; n++) {
    if (!await hayGente(1)) break;
    jugadores().forEach(p => { p.saco = sacoNuevo(); p.gana = 0; });
    const aguante = AGUANTE[0] + Math.floor(Math.random() * (AGUANTE[1] - AGUANTE[0] + 1));
    ganchos.voz(n === 1 ? jerga('¡Chist! Está dormido.') : n === noches ? jerga('Última noche. Se ha vuelto a dormir.') : jerga('Se ha vuelto a dormir. Otra vez.'));
    fase('ronca', { n, total: noches, aguante, susto: -1e9 }, TIEMPO.ronca);
    await espera(TIEMPO.ronca, () => activos().length && activos().every(p => p.saco && p.saco.est !== 'dentro'));
    jugadores().forEach(p => { const s = p.saco ||= sacoNuevo(); if (s.est === 'dentro') s.est = 'fuera'; });      // si se acaba el tiempo, sales con lo que lleves
    await espera(1100); await acabarVoz(2500);
    repartir(new Map(jugadores().filter(p => p.saco.est === 'fuera' && p.saco.pts).map(p => [p, p.saco.pts])));
    const orden = jugadores().filter(p => p.gana).sort((a, b) => b.gana - a.gana), pillados = jugadores().filter(p => p.saco.est === 'pillado');
    ganchos.sonido(orden.length ? 'bien' : 'mal'); ganchos.voz(ronquidoDice(aguante));
    fase('roncaRes', { n, total: noches, aguante, orden, pillados }, TIEMPO.roncaRes); await espera(TIEMPO.roncaRes); await acabarVoz();
  }
}
/* --- Simón: repetir la serie de colores, que crece en uno cada vez --- */
async function rondaSimon() {
  const peques = cfg.nivel === 'peques', x = cfg.nivel === 'canalla' ? 'x' : '', tope = SIMON_MAX[cfg.duracion], sec = [], otro = () => { let c; do c = Math.floor(Math.random() * 4); while (sec.length > 1 && c === sec.at(-1) && c === sec.at(-2)); return c; };
  if (!await hayGente(1)) return;
  jugadores().forEach(p => { p.v = null; p.gana = 0; p.sim = null; p.simMs = 0; });
  J.simon = new Set(jugadores()); const eran = J.simon.size;
  if (!peques) sec.push(otro());
  ganchos.voz(jerga('¡Atentos a los colores!')); let antes = 1;
  for (let n = 1; sec.length < tope; n++) {
    sec.push(otro()); jugadores().forEach(p => { p.sim = null; });
    const ritmo = Math.max(peques ? 700 : 480, (x ? 860 : peques ? 900 : 760) - sec.length * 35), sal = antes ? 2900 : 900, serie = [...sec]; antes = 0;
    fase('simonVe', { n, sec: serie, ritmo, sal }, sal + serie.length * ritmo + 250);
    for (const [k, c] of serie.entries()) { await espera(sal + k * ritmo - (T() - J.ini)); ganchos.sonido('simon' + c + x); }
    await espera(ritmo + 250);
    const plazo = (peques ? 5000 : 3500) + serie.length * (peques ? 1500 : 1100);
    ganchos.sonido('verde'); fase('simonToca', { n, sec: serie }, plazo);
    await espera(plazo, () => { const l = activos().filter(p => J.simon.has(p)); return l.length && l.every(p => p.sim); });
    if ([...J.simon].some(p => p.on && !p.sim)) await dormir(350);
    J.simon.forEach(p => { if (p.sim !== 'bien') { p.sim = 'mal'; J.simon.delete(p); } }); difundir();
    ganchos.sonido(J.simon.size ? 'bien' : 'mal'); await espera(1500);
    if (!J.simon.size || eran > 1 && J.simon.size === 1) break;
  }
  const orden = jugadores().filter(p => p.v > 0).sort((a, b) => b.v - a.v || a.simMs - b.simMs), solo = jugadores().length === 1;
  repartir(new Map(orden.map((p, i) => [p, solo ? Math.min(300, p.v * 35) : 300 - (orden.length > 1 ? 250 * i / (orden.length - 1) : 0)])));
  ganchos.sonido(orden.length ? 'bien' : 'mal'); if (orden[0] && !solo) ganchos.voz(`Gana ${orden[0].nombre}.`);
  fase('retoRes', { tipo: 'simon', orden, titulo: nombreDe('simon') }, 7000); await espera(7000); await acabarVoz();
}
async function rondaAtaque(lista) {
  for (const [i, q] of lista.entries()) {
    const n = i + 1, total = lista.length, ultima = n === total;
    await preguntaTodos(q, n, total); puntuar(q);
    await solucion(q, n, total, { podio: podio(q) });
    const max = Math.min(3, Math.floor(entidades().length / 2)), vistos = new Set();
    J.ataques = acertantes(q).filter(p => !vistos.has(ent(p)) && vistos.add(ent(p))).slice(0, max).map(p => ({ p, hecho: null }));
    if (!J.ataques.length) continue;
    ganchos.sonido('ataque'); ganchos.voz(`Ataca ${J.ataques.map(a => a.p.nombre).join(' y ')}.`);
    fase('ataque', { n, armas: ultima && !J.quedaTest ? ['robar'] : ['robar', 'congelar', 'doble'] }, TIEMPO.ataque);
    await espera(TIEMPO.ataque, () => J.ataques.every(a => a.hecho));
    const lineas = J.ataques.map(a => {
      const yo = ent(a.p);
      const { arma, rival } = a.hecho || { arma: 'robar', rival: clasif().find(e => e !== yo) };
      const l = { arma, rival, de: a.p.nombre, color: yo.color, a: rival?.nombre, n: 0 };
      if (arma === 'robar') { l.n = Math.min(ROBO, rival.pts); sumar(rival, -l.n); sumar(yo, l.n); }
      if (arma === 'congelar') rival.congelado = true;
      if (arma === 'doble') { yo.doble = true; l.rival = null; }
      return l;
    });
    fase('ataqueRes', { n, lineas }, 5000); await espera(5000);
  }
}
/* --- el ataque cuando no hay rivales: duelo contra el presentador --- */
async function rondaDuelo(lista) {
  const rey = J.rey = { id: 'rey', nombre: 'El presentador', color: '#17130F', pts: J.rey1 ?? 1000, congelado: false };
  try {
    for (const [i, q] of lista.entries()) {
      const n = i + 1, total = lista.length, ultima = n === total;
      await preguntaTodos(q, n, total); puntuar(q); await solucion(q, n, total, { podio: podio(q) });
      const p = acertantes(q)[0], yo = entidades()[0]; if (!yo) continue;
      let l;
      if (p) {
        J.ataques = [{ p, hecho: null }]; ganchos.sonido('ataque'); ganchos.voz(jerga('¡Te toca atacar!'));
        fase('ataque', { n, armas: !ultima ? ['robar', 'congelar', 'doble'] : J.quedaTest ? ['robar', 'doble'] : ['robar'] }, TIEMPO.ataque); await espera(TIEMPO.ataque, () => J.ataques[0].hecho);
        const arma = J.ataques[0].hecho?.arma || 'robar';
        l = { arma, rival: rey, de: p.nombre, color: yo.color, a: rey.nombre, n: 0 };
        if (arma === 'robar') { l.n = Math.min(ROBO, rey.pts); rey.pts -= l.n; sumar(yo, l.n); }
        if (arma === 'congelar') rey.congelado = true;
        if (arma === 'doble') { yo.doble = true; l.rival = null; }
      } else {
        l = { arma: rey.congelado ? 'helado' : 'robar', rival: rey.congelado ? null : yo, de: rey.nombre, color: rey.color, a: yo.nombre, n: 0 };
        if (!rey.congelado) { l.n = Math.min(ROBO, yo.pts); sumar(yo, -l.n); rey.pts += l.n; if (l.n) await burla('robo', '¡Te robo!'); }
        rey.congelado = false;
      }
      fase('ataqueRes', { n, lineas: [l] }, 3500); await espera(3500);
    }
  } finally { J.rey1 = rey.pts; J.rey = null; }
}
/* --- parejas: cada uno con su tablero en el móvil --- */
async function rondaParejas(tableros) {
  for (let t = 1; t <= tableros; t++) {
    const pares = 6 + 2 * t, dibujos = barajar(cfg.nivel === 'canalla' ? CARTAS_CANALLA : SIMBOLOS).slice(0, pares);
    jugadores().forEach(p => { p.v = null; p.ms = 0; p.gana = 0; p.pares = pares; p.cartas = barajar([...dibujos, ...dibujos]); });
    fase('parejas', { n: t, total: tableros, pares }, TIEMPO.parejas);
    // quien entra a mitad también recibe tablero
    await espera(TIEMPO.parejas, () => { jugadores().forEach(p => { if (!p.cartas || p.pares !== pares) { p.pares = pares; p.cartas = barajar([...dibujos, ...dibujos]); p.v = null; difundir(); } });
      return activos().length && activos().every(p => p.v === pares); });
    await dormir(300);
    const orden = jugadores().filter(p => p.v).sort((a, b) => b.v - a.v || a.ms - b.ms), solo = jugadores().length === 1;
    repartir(new Map(orden.map((p, i) => [p, solo ? Math.max(50, p.v === pares ? 300 - p.ms / 300 : 150 * p.v / pares) : 300 - (orden.length > 1 ? 250 * i / (orden.length - 1) : 0)])));
    ganchos.sonido(orden.length ? 'bien' : 'mal'); if (orden[0] && !solo) ganchos.voz(`Gana ${orden[0].nombre}.`);
    fase('retoRes', { tipo: 'parejas', orden, titulo: nombreDe('parejas') }, 7000); await espera(7000);
    jugadores().forEach(p => { p.cartas = null; p.pares = 0; });
  }
}

/* --- dibujo: uno dibuja y el resto escribe qué es --- */
const limpio = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(el|la|los|las|un|una|unos|unas) /, '').replace(/[^a-z0-9]/g, '');
function distancia(a, b) {               // letras de diferencia entre dos palabras
  let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] !== b[j - 1])); f = g; }
  return f[b.length];
}
/* --- acaba el refrán (en normal y en peques, cada uno con su lista): cuatro finales y uno bueno. Sin juez: responden todos y puntúan por orden --- */
async function rondaRefranes(n) {
  const todos = refranes(); let libres = todos.filter(q => !J.usadas.has(q.p)); if (libres.length < n) { todos.forEach(q => J.usadas.delete(q.p)); libres = todos; }
  const l = barajar(libres).slice(0, n); ganchos.prepara(l.flatMap(q => [q.p, q.entero]));
  await rondaTest(l.map(q => { J.usadas.add(q.p); const ops = barajar([q.ok, ...q.mal]); return { cat: 'Refranes', texto: q.p, ops, ok: ops.indexOf(q.ok), entero: q.entero }; }));
}
/* --- acaba la frase (solo en canalla): cada uno pone un final y otro jugador, sin saber de quién es cada uno, elige el mejor --- */
// Con mucha gente se juega en varios grupos a la vez, cada uno con su juez, para que todos juzguen una vez sin eternizarse.
const PREMIO_FRASE = 200, gruposFrase = n => n < 8 ? 1 : Math.ceil(n / 7), vueltasFrase = n => n < 3 ? 3 : Math.ceil(n / gruposFrase(n));
// Cada jugador tiene su mazo de 24 finales para toda la partida. En cada ronda salen 4 al azar; el que pone se descarta y los otros vuelven al mazo.
const MAZO = 24, CAMBIOS = 3;
function daMano(p) {
  const { finales } = J.modos.canalla; p.cambios ??= CAMBIOS;
  if (!p.mazo || p.mazo.length < 8) {        // se reparten todos antes de repetir, para que cada uno tenga los suyos
    const tiene = new Set(p.mazo || []); while (tiene.size < Math.min(MAZO, finales.length)) { if (!J.finales?.length) J.finales = barajar(finales); tiene.add(J.finales.pop()); }
    p.mazo = [...tiene];
  }
  // Primero, los que no acaba de ver ni está viendo nadie de su grupo.
  const antes = new Set(p.mano || []), otros = new Set(jugadores().filter(q => q !== p && q.grupo === p.grupo && q.mano).flatMap(q => q.mano)), peso = t => (antes.has(t) ? 2 : 0) + (otros.has(t) ? 1 : 0);
  p.mano = barajar(p.mazo).sort((a, b) => peso(a) - peso(b)).slice(0, 4);
}
const enFrase = r => r + '…', enFinal = r => r[0].toUpperCase() + r.slice(1) + '.';
// Al acabar los jueces, el presentador lee cada frase ganadora entera: primero la frase, una pausa y el final, que no se ve hasta que lo dice.
const GANADORA = { una: 'El juez ya ha hablado. Y la frase ganadora es esta, cabrones.', varias: 'Los jueces ya han hablado. Y las frases ganadoras son estas, cabrones.', solo: 'Pues la que más me ha puesto es esta.' };
async function leer(t, pausa) { ganchos.voz(t); await espera(durVoz(t) * VEL); await acabarVoz(); await espera(pausa * VEL); }
async function rondaFrases(n, ultima) {
  const { frases } = J.modos.canalla; J.juzgado ||= [];
  const faltan = () => activos().filter(p => !J.juzgado.includes(p.id));
  // En la última tanda se sigue hasta que haya juzgado todo el mundo, aunque alguien haya entrado tarde.
  for (let i = 1; i <= n || (ultima && !pocos() && faltan().length && i <= n + 4); i++) {
    if (!await hayGente(1) || (!pocos() && !faltan().length)) break;
    let libres = frases.filter(f => !J.usadas.has('f:' + f)); if (!libres.length) { frases.forEach(f => J.usadas.delete('f:' + f)); libres = frases; }
    const texto = barajar(libres)[0], solo = pocos(), gente = barajar(activos()); J.usadas.add('f:' + texto);
    jugadores().forEach(p => { Object.assign(p, { mano: null, fin: null, juez: false, grupo: null, gana: 0 }); });
    // Los jueces, primero quien aún no lo ha sido; los demás se reparten por igual.
    const jueces = solo ? [] : barajar(faltan()).concat(barajar(gente.filter(p => J.juzgado.includes(p.id)))).slice(0, gruposFrase(gente.length));
    const grupos = solo ? [{ juez: null, ops: [], elegida: null }] : jueces.map(p => { p.juez = true; J.juzgado.push(p.id); return { juez: p, ops: [], elegida: null }; });
    const juegan = gente.filter(p => !p.juez);
    juegan.forEach((p, k) => { p.grupo = k % grupos.length; daMano(p); });
    grupos.forEach((g, k) => { if (g.juez) g.juez.grupo = k; });
    const base = { n: i, total: Math.max(n, i), texto, grupos };
    ganchos.voz(enFrase(texto)); fase('frase', base, 26000);
    await espera(26000, () => { const l = juegan.filter(p => p.on); return l.length && l.every(p => p.fin != null); }); await acabarVoz();
    juegan.forEach(p => { if (p.fin != null) p.mazo = p.mazo.filter(t => t !== p.mano[p.fin]); });
    // Con una persona, el presentador tiene su favorito entre los cuatro; con dos, se queda con el de una de ellas.
    if (solo) { const g = grupos[0], han = juegan.filter(p => p.fin != null), p = barajar(han)[0]; g.final = han.length > 1 ? p.mano[p.fin] : barajar((p || juegan[0]).mano)[0]; g.ganan = p && p.mano[p.fin] === g.final ? [p] : []; }
    else {
      grupos.forEach((g, k) => { g.ops = barajar(juegan.filter(p => p.grupo === k && p.fin != null).map(p => ({ p, t: p.mano[p.fin] }))); });
      const dura = 12000 + 2000 * Math.max(...grupos.map(g => g.ops.length)); if (!grupos.some(g => g.ops.length)) continue; ganchos.sonido('ataque');
      fase('jurado', base, dura); await espera(dura, () => grupos.every(g => g.elegida != null || g.ops.length < 1 || !g.juez.on));
      grupos.forEach(g => { const o = g.ops[g.elegida] || barajar(g.ops)[0]; g.final = o?.t; g.ganan = o ? [o.p] : []; });      // si el juez se duerme, decide la suerte
    }
    grupos.flatMap(g => g.ganan).forEach(p => { p.gana = PREMIO_FRASE; p.aporta = (p.aporta || 0) + PREMIO_FRASE; sumar(ent(p), PREMIO_FRASE); });
    const buenas = [...grupos.entries()].filter(([, g]) => g.final), aviso = GANADORA[solo ? 'solo' : buenas.length > 1 ? 'varias' : 'una'];
    J.saltar = false; ganchos.prepara([aviso, enFrase(texto), ...buenas.map(([, g]) => enFinal(g.final))]);
    for (const [j, [k, g]] of buenas.entries()) {
      fase('fraseRes', { ...base, k, g, lee: true }, ((j ? 0 : durVoz(aviso) + 300) + durVoz(enFrase(texto)) + 450) * VEL);
      if (!j) await leer(aviso, 300);
      await leer(enFrase(texto), 450);
      const d = durVoz(enFinal(g.final)) * VEL + 3000; fase('fraseRes', { ...base, k, g }, d); await leer(enFinal(g.final), 0);
      ganchos.sonido(g.ganan.length ? 'bien' : 'mal'); await espera(Math.max(2200 * VEL, J.fin - T()));
    }
  }
}
function apuntarTrazo(e) {
  const log = J.dib.log; if (!Array.isArray(e) || log.length > 8000) return;
  if (e[0] === 't') {
    const p = e[4]; if (!Number.isFinite(e[1]) || !TINTAS[e[2]] || !GROSORES[e[3]] || !Array.isArray(p) || !p.length || p.length % 2 || p.length > 600 || !p.every(Number.isFinite)) return;
    e = ['t', e[1], e[2], e[3], p.map(x => Math.max(0, Math.min(1000, Math.round(x))))];
  } else if (e[0] === 'u' || e[0] === 'x') e = [e[0]]; else return;
  log.push(e); ganchos.trazo(e);
}
function repartirTrazos() {              // a los móviles que muestran el dibujo
  const log = J.dib.log;
  jugadores().forEach(p => {
    if (!p.ve || !p.on || p.dibN >= log.length) return;
    ganchos.enviar(p.id, { f: 'trazos', i: p.dibN, v: log.slice(p.dibN, p.dibN + 150) }); p.dibN = Math.min(log.length, p.dibN + 150);
    if (p === J.dib.p && p.dibN >= log.length) p.ve = false;      // quien dibuja solo lo necesita si recargó
  });
}
const pistaDe = (w, letra) => w.split(' ').map(x => [...x].map((c, i) => letra && !i ? c.toUpperCase() : '_').join(' ')).join('   ');
const garabatoDe = w => GARABATOS[w] || cfg.nivel === 'canalla' && GARABATOS_CANALLA[w];
function palabrasBot() {
  const l = new Map(J.palabras.map(w => [w[0], w]));
  if (cfg.nivel !== 'peques') { for (const w of J.palabrasDe || []) if (!l.has(w[0])) l.set(w[0], w); if (cfg.nivel === 'canalla') for (const w in GARABATOS_CANALLA) if (!l.has(w)) l.set(w, [w]); }
  return [...l.values()].filter(w => garabatoDe(w[0]));
}
async function rondaDibujo() {
  jugadores().forEach(p => { p.dibujos = 0; p.faltas = 0; });
  const porEq = {}, faltan = () => activos().filter(p => !p.dibujos && p.faltas < 2);
  for (let t = 1; faltan().length || (!activos().length && await hayGente(2)); t++) {
    if (!await hayGente(2)) break;
    const total = t - 1 + faltan().length, dura = turnoDibujo(activos().length);
    // Por equipos se van alternando: le toca al equipo que menos ha dibujado.
    const p = barajar(faltan()).sort((a, b) => (porEq[a.eq] || 0) - (porEq[b.eq] || 0))[0];
    let libres = J.palabras.filter(w => !J.usadas.has('d:' + w[0])); if (libres.length < 3) { J.palabras.forEach(w => J.usadas.delete('d:' + w[0])); libres = J.palabras; }
    // A los bots solo les tocan palabras que saben dibujar.
    if (esBot(p.id)) { const sabe = palabrasBot(), nuevas = sabe.filter(w => !J.usadas.has('d:' + w[0])); const suyas = cfg.nivel === 'canalla' ? nuevas.filter(w => GARABATOS_CANALLA[w[0]]) : []; if (sabe.length) libres = suyas.length ? suyas : nuevas.length ? nuevas : sabe; }
    const palabras = barajar(libres).slice(0, 3), base = { n: t, total, quien: p.nombre, color: ent(p).color };
    J.dib = { p, elegida: null, log: [], intentos: [] };
    jugadores().forEach(x => { Object.assign(x, { r: null, gana: 0, pos: 0, doble: false, casi: false, ult: '', fallos: 0, ve: false, dibN: 0, intento: null }); });
    ganchos.trazo(null); ganchos.voz(`Dibuja ${p.nombre}.`);
    fase('dibElige', { ...base, palabras }, dura.elige); await espera(dura.elige, () => J.dib.elegida || !p.on);
    if (!p.on) { p.faltas++; t--; continue; }          // si vuelve, tendrá otra oportunidad
    p.dibujos = 1; porEq[p.eq] = (porEq[p.eq] || 0) + 1;
    const w = J.dib.elegida || palabras[0]; J.usadas.add('d:' + w[0]);
    J.dib.palabra = w[0]; J.dib.valen = w;
    const adivinan = () => jugadores().filter(x => x !== p);
    fase('dibujo', { ...base, pista: pistaDe(w[0], false) }, dura.dibuja);
    let ultimo = 0, letra = false; const ritmo = jugadores().length > 10 ? 600 : 250;
    await espera(dura.dibuja, () => {
      if (performance.now() - ultimo > ritmo) { ultimo = performance.now(); repartirTrazos(); }
      if (!letra && T() - J.ini > dura.dibuja / 2) { letra = true; J.d.pista = pistaDe(w[0], true); difundir(); }
      const q = adivinan().filter(x => x.on); return !p.on || (q.length && q.every(x => x.r));
    });
    await dormir(350); repartirTrazos();
    const q = { ok: 0, ops: [w[0]] }, pts = porOrden(q), cuantos = pts.size;
    if (cuantos) pts.set(p, 200 * cuantos / adivinan().filter(x => x.on || x.r).length);
    repartir(pts); ganchos.sonido(cuantos ? 'bien' : 'mal'); ganchos.voz(`Era ${w[0]}.`);
    fase('dibRes', { ...base, palabra: w[0], podio: podio(q), cuantos }, dura.final); await espera(dura.final, () => { repartirTrazos(); return false; });
  }
}
/* --- el dibujo cuando no hay quien dibuje: lo hace el presentador --- */
const GARABATEA = { corta: 3, normal: 4, larga: 6 };
async function rondaGarabatos() {
  const total = GARABATEA[cfg.duracion], dura = 40000, pinta = 24000, final = 5500, misDibujos = cfg.nivel === 'canalla' ? { ...GARABATOS, ...GARABATOS_CANALLA } : GARABATOS;
  let ya = []; try { ya = JSON.parse(localStorage.getItem('pya_garabatos')) || []; } catch {}
  let libres = Object.keys(misDibujos).filter(w => !ya.includes(w)); if (libres.length < total) { libres = Object.keys(misDibujos); ya = []; }
  // en canalla, primero los suyos
  const suyos = cfg.nivel === 'canalla' ? w => w in GARABATOS_CANALLA ? 0 : 1 : () => 0, lista = barajar(libres).sort((a, b) => suyos(a) - suyos(b)).slice(0, total); try { localStorage.setItem('pya_garabatos', JSON.stringify([...ya, ...lista])); } catch {}
  const p = { id: 'presentador', nombre: 'El presentador', color: '#17130F' };
  for (const [i, w] of lista.entries()) {
    if (!await hayGente(1)) break;
    const base = { n: i + 1, total, quien: p.nombre, color: p.color };
    J.dib = { p, elegida: null, log: [], intentos: [], palabra: w, valen: J.palabras.find(x => x[0] === w) || [w] };
    jugadores().forEach(x => { Object.assign(x, { r: null, gana: 0, pos: 0, doble: false, casi: false, ult: '', fallos: 0, ve: false, dibN: 0, intento: null }); });
    ganchos.trazo(null); ganchos.voz(jerga('¿Qué estoy dibujando?')); fase('dibujo', { ...base, pista: pistaDe(w, false) }, dura);
    // Reparte los puntos en el tiempo. Los tramos rectos largos se parten para que se vean avanzar.
    const cola = []; misDibujos[w].forEach(([c, g, pts], id) => {
      for (let k = 0; k + 1 < pts.length; k += 2) {
        if (!k) { cola.push([id, c, g, pts[0], pts[1]]); continue; }
        const [a, b, x, y] = [pts[k - 2], pts[k - 1], pts[k], pts[k + 1]], m = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 45));
        for (let q = 1; q <= m; q++) cola.push([id, c, g, a + (x - a) * q / m, b + (y - b) * q / m]);
      }
    });
    let hechos = 0, letra = false, ultimo = 0;
    const avanza = hasta => { for (; hechos < hasta; hechos++) { const [id, c, g, x, y] = cola[hechos]; apuntarTrazo(['t', id, c, g, [x, y]]); } };
    await espera(dura, () => {
      const t = T() - J.ini - 700; if (t > 0) avanza(Math.min(cola.length, Math.ceil(cola.length * t / pinta)));
      if (performance.now() - ultimo > 200) { ultimo = performance.now(); repartirTrazos(); }
      if (!letra && t > dura * .6) { letra = true; J.d.pista = pistaDe(w, true); difundir(); }
      const g = activos(); return g.length && g.every(x => x.r);
    });
    avanza(cola.length); await dormir(350);
    const pts = new Map(jugadores().filter(x => x.r).sort((a, b) => a.r.rt - b.r.rt).map((x, k) => { x.pos = k + 1; x.aciertos++; return [x, Math.max(50, 200 - 150 * x.r.rt / dura)]; }));
    repartir(pts); ganchos.sonido(pts.size ? 'bien' : 'mal'); ganchos.voz(`Era ${w}.`);
    fase('dibRes', { ...base, palabra: w, podio: [...pts.keys()].slice(0, 3).map(x => x.nombre), cuantos: pts.size }, final); await espera(final, () => { repartirTrazos(); return false; });
  }
}
async function rondaRetos() {
  for (const tipo of ['toques', 'crono', 'semaforo']) {
    await intro(tipo);
    jugadores().forEach(p => { p.v = null; p.gana = 0; });
    if (tipo === 'toques') { fase('reto', { tipo }, TIEMPO.toques); await espera(TIEMPO.toques); await dormir(900); }
    if (tipo === 'crono') {
      J.meta = (CRONO[0] + Math.floor(Math.random() * (CRONO[1] - CRONO[0] + 1))) * 1000;
      const dicho = OBJETIVO(J.meta / 1000), avisa = 3500; ganchos.voz(dicho);
      fase('intro', { titulo: `${J.meta / 1000} segundos`, texto: 'Ese es el tiempo. Preparad el dedo…' }, avisa); await espera(avisa); await acabarVoz(2000);
      fase('reto', { tipo, meta: J.meta }, J.meta + 6000); await espera(J.meta + 6000, () => activos().length && activos().every(p => p.v != null)); await dormir(300);
    }
    if (tipo === 'semaforo') {
      fase('reto', { tipo, verde: false }); await espera(2500 + Math.random() * 4000);
      ganchos.sonido('verde'); fase('reto', { tipo, verde: true }, 4000);
      await espera(4000, () => activos().length && activos().every(p => p.v != null));
    }
    const valor = { toques: p => -p.v, crono: p => Math.abs(p.v - J.meta), semaforo: p => p.v }[tipo];
    const orden = jugadores().filter(p => p.v != null && p.v > 0).sort((a, b) => valor(a) - valor(b));
    // En solitario no hay puestos: puntúa la marca.
    const marca = { toques: p => p.v * 5, crono: p => 300 - Math.abs(p.v - J.meta) / 5, semaforo: p => 300 - (p.v - 200) / 2 }[tipo];
    const solo = jugadores().length === 1;
    repartir(new Map(orden.map((p, i) => [p, solo ? Math.max(50, Math.min(300, marca(p))) : 300 - (orden.length > 1 ? 250 * i / (orden.length - 1) : 0)])));
    ganchos.sonido('bien'); if (orden[0] && !solo) ganchos.voz(`Gana ${orden[0].nombre}.`);
    fase('retoRes', { tipo, orden, titulo: nombreDe(tipo) }, 7000); await espera(7000);
  }
}
const conVideoHay = () => ganchos.sinVideo?.() === false && J.banco.some(q => q.clip && VideosPi.cual(q.p));
async function rondaFinal() {
  const [q] = sacar(1, !!conVideoHay());
  jugadores().forEach(p => { p.apuesta = null; });
  fase('apuesta', { cat: q.cat }, TIEMPO.apuesta);
  ganchos.voz(`La categoría es ${q.cat}. Haced vuestras apuestas.`);
  await espera(TIEMPO.apuesta, () => activos().length && activos().every(p => p.apuesta != null)); await acabarVoz(5000);
  await preguntaTodos(q, 1, 1);
  const base = new Map(entidades().map(e => [e, Math.max(e.pts, 200)])), pts = porOrden(q);
  jugadores().forEach(p => {
    if (!p.on && !p.r) return;
    const bien = p.r?.v === q.ok;
    pts.set(p, (pts.get(p) || 0) + (bien ? (p.doble ? 2 : 1) : -1) * base.get(ent(p)) * (p.apuesta ?? 0));
  });
  repartir(pts); J.toca = 'bien';
  await solucion(q, 1, 1, { podio: podio(q) });
}

/* --- partida guardada: al empezar cada ronda, por si la página se recarga --- */
const CAJON = () => J.sinTele ? 'pya_partida_movil' : 'pya_partida_tele';
const DATOS = ['id', 'nombre', 'eq', 'pts', 'aciertos', 'tirado', 'congelado', 'doble', 'bicho', 'color', 'mazo', 'cambios'];
const copia = x => Object.fromEntries(DATOS.map(k => [k, x[k]]));
function guardarPartida(ronda, paso) {
  try {
    if (!ronda) return localStorage.removeItem(CAJON());
    localStorage.setItem(CAJON(), JSON.stringify({ cuando: Date.now(), ronda, tema: J.tema, ruletaVista: J.ruletaVista, plan: J.plan, paso, cupo: J.cupo, vistas: J.vistas, juzgado: J.juzgado, rey1: J.rey1, cfg, jug: jugadores().map(copia), equipos: J.equipos.map(copia), usadas: [...J.usadas] }));
  } catch {}
}
function partidaGuardada() {
  try { const g = JSON.parse(localStorage.getItem(CAJON())); return g && g.plan?.[g.paso] && REGLAS[g.ronda === 'retos' ? 'toques' : g.ronda] && Date.now() - g.cuando < 3 * 3600e3 ? g : null; } catch { return null; }
}
const nombreRonda = id => id === 'retos' ? 'Retos' : nombreDe(id);
function recuperarPartida() {
  const g = partidaGuardada(); if (!g) return;
  Object.assign(cfg, g.cfg); crearEquipos(); g.equipos.forEach((e, i) => J.equipos[i] && Object.assign(J.equipos[i], e));
  J.jug.clear(); g.jug.forEach(p => J.jug.set(p.id, { ini: 0, aporta: 0, color: '#17130F', on: false, visto: Date.now(), ...p }));
  jugadores().forEach(p => { if (p.bicho == null) ponerBicho(p); });
  J.usadas = new Set(g.usadas); J.vetados = null; J.reanuda = g; fase('sala');
}

/* --- orden de la partida: tandas cortas, mezcladas al azar --- */
// Parte n en tandas de unas 3: 5 son 3 y 2; 8 son 3, 3 y 2.
const tandas = n => { const k = Math.max(1, Math.round(n / 3)); return Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0)); };
const CON_TEST = ['todos', 'refranes', 'mayoria', 'musica', 'ataque', 'final'];      // responden todos a la vez: ahí se gastan el doble y el hielo de la ruleta
function hacerPlan(gente = jugadores().length) {
  const n = DURACION[cfg.duracion], r = cfg.rondas, unos = k => Array(k).fill(1);
  const grupos = Object.entries({
    todos: r.todos && tandas(n), pulsador: r.pulsador && tandas(n), mayoria: r.mayoria && J.opinionesDe?.length && tandas(Math.ceil(n * .7)),
    musica: r.musica && J.canciones?.length >= 4 && tandas(n), ataque: r.ataque && tandas(n), ronca: r.ronca && unos(RONQUIDOS[cfg.duracion]), patata: r.patata && unos(PATATAS[cfg.duracion]),
    frases: r.frases !== false && cfg.nivel === 'canalla' && J.modos?.canalla?.frases?.length && tandas(vueltasFrase(gente)),
    refranes: hayRefranes() && tandas(Math.ceil(n * .7)),
    parejas: r.parejas && [PAREJAS[cfg.duracion]], dibujo: r.dibujo && J.palabrasDe?.length && [1], retos: r.retos && [1], letra: r.letra !== false && preguntasLetra().length && unos(VECES_LETRA[cfg.duracion]), simon: r.simon && [1]      // las de una sola vez van enteras
  }).filter(([, t]) => t);
  // Cada prueba reparte sus tandas a lo largo de toda la partida. Entre varios sorteos se queda uno sin repeticiones seguidas.
  let plan = null, peor = Infinity;
  for (let v = 0; v < 300 && peor; v++) {
    const l = grupos.flatMap(([id, t]) => t.map((k, i) => ({ id, n: k, x: (i + Math.random()) / t.length }))).sort((a, b) => a.x - b.x);
    const mal = l.filter((x, i) => i && x.id === l[i - 1].id).length + (l[0]?.id !== 'todos' && r.todos ? .5 : 0);      // se empieza por lo más fácil de explicar
    if (mal < peor) { peor = mal; plan = l; }
  }
  plan = (plan || []).reduce((a, { id, n }) => { const u = a.at(-1); if (u?.id === id) u.n += n; else a.push({ id, n }); return a; }, []);
  if (r.final) plan.push({ id: 'final', n: 1 });
  // Descansos con clasificación y ruleta, a intervalos iguales: los justos para que lance todo el mundo, tres como mucho en cada uno.
  const m = plan.length - 1, d = Math.min(m, Math.max(Math.round(m / 2.5), r.ruleta && gente > 1 ? Math.ceil(gente / TIRADAS_MAX) : 0));
  for (let i = 1; i <= d; i++) plan[Math.round(i * (m + 1) / (d + 1)) - 1].para = true;
  return plan;
}
const quedanDescansos = i => J.plan.slice(i).filter(x => x.para).length;

/* --- partida completa --- */
async function jugar() {
  if (J.enJuego || !jugadores().length) return;
  const R = J.reanuda; J.reanuda = null;
  abortar = false; J.enJuego = true; J.plato = 'base'; J.mono = !!R; J.nChiste = 0;
  if (pausaDesde) pausar();
  if (J.cargando) await Promise.race([J.cargando, dormir(8000)]);      // por si se empieza antes de tener listos los vídeos y las canciones
  if (!R) {
    jugadores().forEach(p => { Object.assign(p, { pts: 0, aciertos: 0, dibujos: 0, tirado: false, congelado: false, doble: false, mazo: null, cambios: CAMBIOS }); });
    J.equipos.forEach(e => Object.assign(e, { pts: 0, congelado: false, doble: false }));
  }
  cerrarRonda();
  if (porEquipos()) barajar(jugadores()).forEach(p => { if (p.eq == null) p.eq = equipoMenor(); });
  const r = cfg.rondas, solo = jugadores().length === 1;
  try {
    const hace = {
      todos: n => rondaTest(sacar(n, true)), pulsador: n => rondaPulsador(sacar(n)), parejas: n => rondaParejas(n), mayoria: n => rondaMayoria(n), musica: async n => { const l = await preguntasMusica(n); if (l.length) await rondaTest(l); },
      ronca: n => rondaRonca(n), ataque: n => (entidades().length < 2 ? rondaDuelo : rondaAtaque)(sacar(n, true)), dibujo: () => (activos().length < 2 ? rondaGarabatos : rondaDibujo)(), patata: n => rondaPatata(n), retos: () => rondaRetos(), simon: () => rondaSimon(), refranes: n => rondaRefranes(n), letra: n => rondaLetra(n), frases: n => rondaFrases(n, !J.queda.includes('frases')), final: () => rondaFinal()
    };
    // la misma prueba se presenta de otra forma si no hay rivales
    const cual = id => id === 'mayoria' && pocos() ? 'opino' : id === 'ataque' && entidades().length < 2 ? 'duelo' : id === 'dibujo' && activos().length < 2 ? 'garabatos' : id === 'frases' && pocos() ? 'frasesyo' : id;
    const votan = votosTema(), votables = temasVoto(), habia = hayVoto(); let hay = votan.some(Boolean); elegirTema(R?.tema);
    if (!R) {
      const [id, nombre, color] = temaDe(J.tema); if (!habia) hay = false; const pica = id === 'canalla' && habia && cfg.rondas.presentador ? barajar(PRESENTA.canalla.ELEGIDO[jugadores().length === 1 ? 's' : 'g'])[0] : ''; jugadores().forEach(p => { p.voto = null; });
      ganchos.sonido('ronda'); ganchos.voz(pica ? pica : !habia || id === 'canalla' ? `¡Empieza el ${nombre}!` : hay && jugadores().length > 1 ? `¡Ha ganado ${nombre}!` : `Hoy jugamos con ${nombre}.`);
      fase('tema', { id, nombre, color, votos: hay ? votan[votables.findIndex(t => t[0] === id)] : 0, pulla: pica }, TIEMPO.tema); await espera(TIEMPO.tema); await acabarVoz();
    }
    J.cupo = R?.cupo || 0; J.ruletaVista = !!R?.ruletaVista; J.vistas = R?.vistas || []; J.juzgado = R?.juzgado || []; J.recta = false; J.dijo = ''; J.finales = null; J.rey1 = R?.rey1 ?? 1000; J.plan = R?.plan || hacerPlan();
    if (cfg.rondas.presentador && !R) await intro('bienvenida');
    for (let i = R?.paso || 0; i < J.plan.length; i++) {
      const x = J.plan[i], luego = J.plan.slice(i + 1); J.queda = luego.map(y => y.id); J.quedaTest = luego.some(y => CON_TEST.includes(y.id));
      guardarPartida(x.id, i);
      try {
      J.saltable = true;
      if (x.id !== 'retos') await (J.vistas.includes(x.id) ? vuelta : intro)(cual(x.id));
      if (!J.vistas.includes(x.id)) J.vistas.push(x.id);
      await hace[x.id](x.n);
      } catch (e) { if (!(e instanceof Salto)) throw e; ganchos.musica('para'); ganchos.voz(''); } finally { J.saltable = false; }
      // Clasificación siempre, y en los descansos también la ruleta. Tras la última prueba sale ya con la tirada final o con el podio.
      if (luego.length) try { J.saltable = true; await marcador(luego.length, x.para); if (x.para && r.ruleta) await ruleta(quedanDescansos(i), J.quedaTest); } catch (e) { if (!(e instanceof Salto)) throw e; ganchos.voz(''); } finally { J.saltable = false; }
    }
    if (r.ruleta && J.plan.length) { await marcador(0, true); await ruletaFinal(); }
    guardarPartida(null);
    const lista = clasif(), ganan = lista.filter(e => e.pts === lista[0].pts).map(e => e.nombre);
    const mejor = [...jugadores()].sort((a, b) => b.aciertos - a.aciertos)[0];
    J.ronda = null; J.enJuego = false; J.plato = 'fin';
    ganchos.sonido('final'); ganchos.voz(solo ? `Has conseguido ${lista[0].pts} puntos.` : `${ganan.length > 1 ? 'Empate entre' : 'Victoria para'} ${ganan.join(' y ')}.`);
    const adios = cfg.rondas.presentador ? unaDe(GUION[cfg.nivel][solo ? 'ADIOSOLO' : 'ADIOS'], solo ? 'ADIOSOLO' : 'ADIOS') : '';
    fase('fin', { lista, ganan, mejor, adios });
    if (adios) (async () => { const nf = J.nf; await dormir(600); await acabarVoz(); if (J.fase === 'fin' && J.nf === nf && !J.enJuego) ganchos.voz(adios); })();
  } catch (e) {
    J.enJuego = false; J.ronda = null; J.plato = 'base'; ganchos.musica('para'); ganchos.voz(''); if (e instanceof Fin) guardarPartida(null);
    if (!(e instanceof Fin)) console.error(e);
    fase('sala');
  }
}
