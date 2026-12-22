/* Lógica del concurso. Se ejecuta en la página de la tele. */
const COLORES = [
  ['Rojos', '#E4312B'], ['Azules', '#1F5FD6'], ['Verdes', '#118A4E'], ['Morados', '#7A2BBF'],
  ['Rosas', '#D6247F'], ['Naranjas', '#C65100'], ['Turquesas', '#0B7F8C'], ['Negros', '#17130F']
];
const DURACION = { corta: 5, normal: 8, larga: 12 };   // preguntas por ronda
const TIEMPO = { pregunta: 15000, solucion: 5500, pulsa: 14000, turno: 8000, ataque: 14000, intro: 7000, marcador: 7000, apuesta: 14000, toques: 8000, crono: 13000, ruleta: 10000, giro: 5500, giroRes: 5000 };
const ROBO = 150, ESPERA_HIELO = 5000, CRONO = 7000;

const cfg = { jugadores: 28, modo: 'equipos', equipos: 4, duracion: 'normal', voz: true,
  rondas: { todos: true, pulsador: true, musica: true, ataque: true, retos: true, final: true, ruleta: true } };
const VEL = Number(new URLSearchParams(location.search).get('vel')) || 1; // solo para pruebas

const J = { fase: 'config', d: {}, fin: 0, dur: 0, ronda: null, equipos: [], jug: new Map(), banco: [], usadas: new Set(), canciones: [], enJuego: false };
const ganchos = { cambio() {}, sonido() {}, voz() {}, musica() {}, enviar() {} };

/* --- reloj con pausa --- */
let pausaDesde = 0, pausado = 0;
const T = () => ((pausaDesde || performance.now()) - pausado) * VEL;
function pausar() {
  if (pausaDesde) { pausado += performance.now() - pausaDesde; pausaDesde = 0; }
  else pausaDesde = performance.now();
  J.pausa = !!pausaDesde; ganchos.musica(J.pausa ? 'pausa' : 'sigue'); difundir();
}
class Fin extends Error {}
let abortar = false;
const dormir = ms => new Promise(r => setTimeout(r, ms));
async function espera(ms, listo = () => false) {
  const hasta = T() + ms;
  while (T() < hasta) {
    if (abortar) throw new Fin();
    if (!J.pausa && listo()) break;
    await dormir(40);
  }
}
const barajar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* --- jugadores y equipos --- */
const jugadores = () => [...J.jug.values()];
const activos = () => jugadores().filter(p => p.on);
const porEquipos = () => cfg.modo === 'equipos';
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

/* --- mensajes de los móviles --- */
function recibir(m) {
  if (!m || typeof m.id !== 'string' || !/^[A-Z]{12}$/.test(m.id)) return;
  let p = J.jug.get(m.id);
  if (m.t === 'adios') { if (p) { p.on = false; difundir(); } return; }
  if (m.t === 'hola') {
    if (!p) {
      if (J.fase === 'config') return ganchos.enviar(m.id, { f: 'cerrada' });
      if (jugadores().length >= cfg.jugadores) return ganchos.enviar(m.id, { f: 'llena' });
      let nombre = String(m.nombre || '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Jugador', n = 2;
      const pedido = nombre;
      while (jugadores().some(x => x.nombre.toLowerCase() === nombre.toLowerCase())) nombre = pedido.slice(0, 11) + ' ' + n++;
      p = { id: m.id, nombre, eq: null, pts: 0, ini: 0, aciertos: 0, color: '#17130F' };
      if (J.enJuego && porEquipos()) p.eq = equipoMenor();
      J.jug.set(p.id, p); ganchos.sonido('entra');
    }
    const antes = p.on; p.on = true; p.visto = Date.now();
    if (!antes) { p.clave = ''; difundir(); } else if (m.k !== p.k) enviarA(p, true); else ganchos.enviar(p.id, { f: 'eco' });
    return;
  }
  if (!p) return ganchos.enviar(m.id, { f: 'fuera' });
  p.on = true; p.visto = Date.now();
  if (J.pausa) return;
  const d = J.d, pasado = T() - J.ini;
  // El móvil mide su propio tiempo de reacción para compensar la latencia (hasta 1,5 s).
  const rt = Math.max(pasado - 1500 * VEL, Math.min(pasado, Number(m.rt) * VEL || pasado));
  if (m.t === 'equipo' && J.fase === 'sala' && porEquipos() && J.equipos[m.v]) p.eq = m.v;
  else if (m.t === 'resp' && J.fase === 'pregunta' && !p.r && T() >= (p.hielo || 0) - 400 && d.ops[m.v] !== undefined) p.r = { v: m.v, rt };
  else if (m.t === 'pulsa' && J.fase === 'pulsa' && puedePulsar(p) && !J.pulsan.some(x => x.p === p)) { J.pulsan.push({ p, rt }); return; }
  else if (m.t === 'resp' && J.fase === 'turno' && J.turno === p && J.turnoR == null && d.ops[m.v] !== undefined && !d.malas.includes(m.v)) { J.turnoR = m.v; return; }
  else if (m.t === 'ataque' && J.fase === 'ataque') {
    const a = J.ataques.find(x => x.p === p && !x.hecho);
    const rival = entidades().find(e => e.id === m.rival);
    if (a && d.armas.includes(m.arma) && (m.arma === 'doble' || (rival && rival !== ent(p)))) a.hecho = { arma: m.arma, rival };
    else return;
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
  const yo = { nombre: p.nombre, pts: e ? e.pts : 0, puesto: e && J.enJuego ? puesto(e) : 0, eq: porEquipos() && e ? { i: e.i, nombre: e.nombre, color: e.color } : null };
  const v = { f, yo, ronda: J.ronda?.nombre, pausa: !!J.pausa };
  if (f === 'sala') Object.assign(v, { modo: cfg.modo, equipos: porEquipos() ? J.equipos.map(x => ({ nombre: x.nombre, color: x.color, n: jugadores().filter(q => q.eq === x.i).length })) : null });
  if (f === 'intro') Object.assign(v, { titulo: d.titulo, texto: d.texto });
  if (f === 'pregunta') Object.assign(v, { n: d.n, texto: d.texto, ops: d.ops, r: p.r ? p.r.v : null, hielo: p.hielo && !p.r ? Math.max(0, (p.hielo - J.ini) / VEL) : 0, doble: !!p.doble });
  if (f === 'solucion') Object.assign(v, { n: d.n, bien: d.sinTurno ? null : (p.r ? p.r.v === d.ok : null), buena: d.ops[d.ok], gana: p.gana || 0 });
  if (f === 'pulsa') Object.assign(v, { n: d.n, it: d.it, texto: d.texto, puede: puedePulsar(p) });
  if (f === 'turno') Object.assign(v, { n: d.n, it: d.it, texto: d.texto, quien: d.quien, mio: J.turno === p, ops: J.turno === p ? d.ops : null, malas: d.malas });
  if (f === 'ataque') {
    const a = J.ataques.find(x => x.p === p);
    Object.assign(v, { n: d.n, quienes: J.ataques.map(x => x.p.nombre), mio: !!a && !a.hecho, hecho: !!a?.hecho, armas: d.armas,
      rivales: a && !a.hecho ? clasif().filter(x => x !== e).map(x => ({ id: x.id, nombre: x.nombre, pts: x.pts, color: x.color })) : null });
  }
  if (f === 'ataqueRes') Object.assign(v, { n: d.n, sufre: d.lineas.filter(l => l.rival === e).map(l => ({ arma: l.arma, de: l.de, n: l.n })) });
  if (f === 'reto') Object.assign(v, { tipo: d.tipo, verde: d.verde, v: d.tipo === 'toques' ? null : p.v ?? null });
  if (f === 'retoRes') Object.assign(v, { tipo: d.tipo, gana: p.gana || 0, pos: d.orden.indexOf(p) + 1 });
  if (f === 'apuesta') Object.assign(v, { cat: d.cat, a: p.apuesta ?? null });
  if (f === 'ruleta' || f === 'giro' || f === 'giroRes') Object.assign(v, { quien: d.quien, motivo: d.motivo, mio: J.lanza.p === p, texto: d.texto, bueno: d.bueno });
  if (f === 'fin') Object.assign(v, { gana: e && puesto(e) === 1 });
  return v;
}
function enviarA(p, forzar) {
  const v = vista(p), clave = JSON.stringify(v);
  if (clave === p.clave && !forzar) return;
  if (clave !== p.clave) p.k = (p.k || 0) + 1;
  p.clave = clave;
  ganchos.enviar(p.id, { ...v, k: p.k, rem: Math.max(0, (J.fin - T()) / VEL), dur: J.dur / VEL });
}
function difundir() { jugadores().forEach(p => p.on && enviarA(p)); ganchos.cambio(); }
function fase(f, d = {}, ms = 0) {
  J.fase = f; J.d = d; J.dur = ms; J.ini = T(); J.fin = J.ini + ms; J.nf = (J.nf || 0) + 1;
  difundir();
}

/* --- rondas --- */
function sacar(n) {
  let libres = J.banco.filter(q => !J.usadas.has(q.p));
  if (libres.length < n) { J.usadas.clear(); libres = J.banco; }
  return barajar(libres).slice(0, n).map(q => {
    J.usadas.add(q.p);
    const ops = barajar([q.ok, ...q.mal]);
    return { cat: q.cat, texto: q.p, ops, ok: ops.indexOf(q.ok) };
  });
}
function preguntasMusica(n) {
  return barajar(J.canciones).slice(0, n).map(c => {
    const ops = barajar([c, ...barajar(J.canciones.filter(x => x.nombre !== c.nombre)).slice(0, 3)]).map(x => x.nombre);
    return { cat: 'Música', texto: '¿Qué canción está sonando?', ops, ok: ops.indexOf(c.nombre), audio: c };
  });
}
async function intro(nombre, texto) {
  J.ronda = { nombre }; ganchos.sonido('ronda'); ganchos.voz(`${nombre}. ${texto}`);
  fase('intro', { titulo: nombre, texto }, TIEMPO.intro); await espera(TIEMPO.intro);
}
async function marcador() {
  const lista = clasif().map(e => ({ e, dif: e.pts - e.ini }));
  fase('marcador', { lista }, TIEMPO.marcador);
  if (lista[0]) ganchos.voz(`En cabeza, ${lista[0].e.nombre}.`);
  await espera(TIEMPO.marcador);
  const mejor = Math.max(...lista.map(x => x.dif)), gana = barajar(lista.filter(x => x.dif === mejor))[0]?.e;
  // Por equipos, lanza quien más puntos ha aportado al equipo ganador en la ronda.
  const lanza = !gana ? null : !porEquipos() ? gana
    : barajar(jugadores().filter(p => ent(p) === gana)).sort((a, b) => b.on - a.on || (b.aporta || 0) - (a.aporta || 0))[0];
  cerrarRonda();
  return lanza;
}
function cerrarRonda() { entidades().forEach(e => { e.ini = e.pts; }); jugadores().forEach(p => { p.aporta = 0; }); }

/* --- ruleta entre rondas --- */
function casillas(quedaTest) {   // alternan buenas y malas
  const rivales = entidades().length > 1;
  const mas = { id: 'mas100', t: '+100', b: 1 }, menos = { id: 'menos100', t: '−100', b: 0 };
  return [
    { id: 'mas300', t: '+300', b: 1 }, { id: 'bancarrota', t: 'Bancarrota', b: 0 },
    quedaTest ? { id: 'doble', t: 'Doble', b: 1 } : mas, { id: 'menos150', t: '−150', b: 0 },
    rivales ? { id: 'roba', t: 'Roba 150', b: 1 } : mas, rivales ? { id: 'reparte', t: 'Reparte todo', b: 0 } : menos,
    { id: 'mas150', t: '+150', b: 1 }, quedaTest ? { id: 'hielo', t: 'Hielo', b: 0 } : menos,
    { id: 'otra', t: 'Tira otra vez', b: 1 }, rivales ? { id: 'regala', t: 'Regala 100', b: 0 } : menos,
    rivales ? { id: 'rivalesMenos', t: 'Rivales −50', b: 1 } : mas, { id: 'cuarto', t: '−25 %', b: 0 },
    mas, rivales ? { id: 'rivalesMas', t: 'Rivales +50', b: 0 } : menos
  ];
}
function aplicarCasilla(p, c) {
  const e = ent(p), n = e.nombre, otros = clasif().filter(x => x !== e), s = porEquipos();
  const suma = v => { const antes = e.pts; sumar(e, v); const r = e.pts - antes; return r ? `${n}: ${r > 0 ? '+' : '−'}${Math.abs(r)} puntos` : `${n} no ${s ? 'tienen' : 'tiene'} puntos que perder`; };
  const fijo = c.id.match(/^(mas|menos)(\d+)$/);
  if (fijo) return suma((fijo[1] === 'mas' ? 1 : -1) * fijo[2]);
  if (c.id === 'otra') return `${p.nombre} vuelve a lanzar`;
  if ((c.id === 'bancarrota' || c.id === 'reparte') && !e.pts) return `${n} no ${s ? 'tienen' : 'tiene'} puntos que perder`;
  if (c.id === 'bancarrota') { const x = e.pts; e.pts = 0; return `${n} ${s ? 'pierden' : 'pierde'} sus ${x} puntos`; }
  if (c.id === 'reparte') {
    const x = e.pts, toca = Math.round(x / otros.length); e.pts = 0; otros.forEach(r => sumar(r, toca));
    return `${n} ${s ? 'reparten' : 'reparte'} sus ${x} puntos: ${toca} para cada rival`;
  }
  if (c.id === 'cuarto') return suma(-e.pts / 4);
  if (c.id === 'doble') { e.doble = true; return `${n}: su próxima pregunta tipo test vale el doble`; }
  if (c.id === 'hielo') { e.congelado = true; return `${n}: 5 segundos de hielo en su próxima pregunta tipo test`; }
  if (c.id === 'roba') { const r = otros[0], x = Math.min(150, r.pts); sumar(r, -x); sumar(e, x); return `${n} ${s ? 'roban' : 'roba'} ${x} puntos a ${r.nombre}`; }
  if (c.id === 'regala') { const r = otros.at(-1), x = Math.min(100, e.pts); sumar(e, -x); sumar(r, x); return `${n} ${s ? 'regalan' : 'regala'} ${x} puntos a ${r.nombre}`; }
  const v = c.id === 'rivalesMas' ? 50 : -50; otros.forEach(r => sumar(r, v));
  return v > 0 ? `Todos salvo ${n} ganan 50 puntos` : `Todos salvo ${n} pierden 50 puntos`;
}
async function tirada(p, motivo, quedaTest) {
  p.tirado = true; J.lanza = { p, ya: false };
  const segs = casillas(quedaTest), i = Math.floor(Math.random() * segs.length);
  const d = { quien: p.nombre, color: ent(p).color, motivo, segs };
  ganchos.voz(`Lanza ${p.nombre}, ${motivo}.`);
  fase('ruleta', d, TIEMPO.ruleta);
  await espera(TIEMPO.ruleta, () => J.lanza.ya || !p.on);         // si no lanza, gira sola
  fase('giro', { ...d, angulo: 360 * 6 - (i + (Math.random() - .5) * .7) * 360 / segs.length }, TIEMPO.giro);
  const angulo = J.d.angulo;
  await espera(TIEMPO.giro + 300);
  const texto = aplicarCasilla(p, segs[i]), bueno = !!segs[i].b;
  ganchos.sonido(bueno ? 'bien' : 'mal'); ganchos.voz(texto.replace('−', 'menos '));
  fase('giroRes', { ...d, angulo, i, texto, bueno }, TIEMPO.giroRes); await espera(TIEMPO.giroRes);
  if (segs[i].id === 'otra') await tirada(p, 'otra vez', quedaTest);
}
async function ruleta(ganador, quedaTest) {
  J.ronda = { nombre: 'La ruleta' };
  if (ganador) await tirada(ganador, 'por ganar la ronda', quedaTest);
  const [otro] = barajar(activos().filter(p => !p.tirado));
  if (otro) await tirada(otro, 'por sorteo', quedaTest);
  cerrarRonda();
}
async function preguntaTodos(q, n, total) {
  jugadores().forEach(p => {
    const e = ent(p); p.r = null; p.gana = 0;
    p.hielo = e.congelado ? T() + ESPERA_HIELO : 0; p.doble = !!e.doble;
  });
  entidades().forEach(e => { e.congelado = false; e.doble = false; });
  if (q.audio) ganchos.musica('suena', q.audio); else ganchos.voz(q.texto);
  fase('pregunta', { ...q, n, total }, TIEMPO.pregunta);
  await espera(TIEMPO.pregunta, () => activos().length && activos().every(p => p.r));
  if (!activos().every(p => p.r)) await dormir(350);  // respuestas que venían de camino
}
async function solucion(q, n, total, extra = {}) {
  const cuenta = q.ops.map((_, i) => jugadores().filter(p => p.r?.v === i).length);
  ganchos.voz(`La respuesta es ${q.ops[q.ok]}.`);
  fase('solucion', { ...q, n, total, cuenta, ...extra }, TIEMPO.solucion);
  await espera(TIEMPO.solucion); ganchos.musica('para');
}
const acertantes = q => jugadores().filter(p => p.r?.v === q.ok).sort((a, b) => a.r.rt - b.r.rt);
function puntuar(q) {
  const pts = new Map();
  acertantes(q).forEach(p => {
    p.aciertos++;
    pts.set(p, (100 + 100 * Math.max(0, 1 - p.r.rt / TIEMPO.pregunta)) * (p.doble ? 2 : 1));
  });
  repartir(pts); ganchos.sonido(pts.size ? 'bien' : 'mal');
}
async function rondaTest(lista) {
  for (const [i, q] of lista.entries()) {
    await preguntaTodos(q, i + 1, lista.length); puntuar(q);
    await solucion(q, i + 1, lista.length, { rapido: acertantes(q)[0]?.nombre });
  }
}
async function rondaPulsador(lista) {
  for (const [i, q] of lista.entries()) {
    const base = { cat: q.cat, texto: q.texto, n: i + 1, total: lista.length };
    const malas = []; let ganador = null; J.fuera = new Set();
    jugadores().forEach(p => { p.gana = 0; p.r = null; });
    for (let it = 0; it < 3 && !ganador; it++) {
      if (!activos().some(puedePulsar)) break;
      J.pulsan = []; J.turno = null; J.turnoR = null;
      if (!it) ganchos.voz(q.texto);
      fase('pulsa', { ...base, it, malas: [...malas], ops: it ? q.ops : null }, it ? 8000 : TIEMPO.pulsa);
      await espera(J.dur, () => J.pulsan.length);
      if (!J.pulsan.length) await dormir(300);
      if (!J.pulsan.length) break;
      await dormir(300);                            // margen para comparar pulsaciones casi simultáneas
      const p = J.pulsan.sort((a, b) => a.rt - b.rt)[0].p, e = ent(p);
      J.turno = p; ganchos.voz(''); ganchos.sonido('pulsador');
      fase('turno', { ...base, it, ops: q.ops, malas: [...malas], quien: p.nombre, color: e.color }, TIEMPO.turno);
      await espera(TIEMPO.turno, () => J.turnoR != null);
      if (J.turnoR == null) await dormir(300);
      if (J.turnoR === q.ok) { ganador = p; p.aciertos++; p.gana = 200; p.aporta = (p.aporta || 0) + 200; sumar(e, 200); ganchos.sonido('bien'); }
      else { if (J.turnoR != null) malas.push(J.turnoR); sumar(e, -50); J.fuera.add(e); ganchos.sonido('mal'); await espera(700); }
    }
    await solucion(q, i + 1, lista.length, { sinTurno: true, malas, acierta: ganador?.nombre || null });
  }
}
async function rondaAtaque(lista) {
  for (const [i, q] of lista.entries()) {
    const n = i + 1, total = lista.length, ultima = n === total;
    await preguntaTodos(q, n, total); puntuar(q);
    await solucion(q, n, total, { rapido: acertantes(q)[0]?.nombre });
    const max = Math.min(3, Math.floor(entidades().length / 2)), vistos = new Set();
    J.ataques = acertantes(q).filter(p => !vistos.has(ent(p)) && vistos.add(ent(p))).slice(0, max).map(p => ({ p, hecho: null }));
    if (!J.ataques.length) continue;
    ganchos.sonido('ataque'); ganchos.voz(`Ataca ${J.ataques.map(a => a.p.nombre).join(' y ')}.`);
    fase('ataque', { n, armas: ultima ? ['robar'] : ['robar', 'congelar', 'doble'] }, TIEMPO.ataque);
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
async function rondaRetos() {
  const textos = {
    toques: ['Dedos locos', 'Toca la pantalla tan rápido como puedas durante 8 segundos.'],
    crono: ['Reloj a ciegas', 'Para el cronómetro en 7 segundos exactos. Desaparece a los 2 segundos.'],
    semaforo: ['Semáforo', 'Espera al verde y toca. Si tocas en rojo, quedas fuera.']
  };
  for (const tipo of ['toques', 'crono', 'semaforo']) {
    await intro(...textos[tipo]);
    jugadores().forEach(p => { p.v = null; p.gana = 0; });
    if (tipo === 'toques') { fase('reto', { tipo }, TIEMPO.toques); await espera(TIEMPO.toques); await dormir(900); }
    if (tipo === 'crono') { fase('reto', { tipo }, TIEMPO.crono); await espera(TIEMPO.crono, () => activos().length && activos().every(p => p.v != null)); await dormir(300); }
    if (tipo === 'semaforo') {
      fase('reto', { tipo, verde: false }); await espera(2500 + Math.random() * 4000);
      ganchos.sonido('verde'); fase('reto', { tipo, verde: true }, 4000);
      await espera(4000, () => activos().length && activos().every(p => p.v != null));
    }
    const valor = { toques: p => -p.v, crono: p => Math.abs(p.v - CRONO), semaforo: p => p.v }[tipo];
    const orden = jugadores().filter(p => p.v != null && p.v > 0).sort((a, b) => valor(a) - valor(b));
    repartir(new Map(orden.map((p, i) => [p, 300 - (orden.length > 1 ? 250 * i / (orden.length - 1) : 0)])));
    ganchos.sonido('bien'); if (orden[0]) ganchos.voz(`Gana ${orden[0].nombre}.`);
    fase('retoRes', { tipo, orden, titulo: textos[tipo][0] }, 7000); await espera(7000);
  }
}
async function rondaFinal() {
  const [q] = sacar(1);
  jugadores().forEach(p => { p.apuesta = null; });
  fase('apuesta', { cat: q.cat }, TIEMPO.apuesta);
  ganchos.voz(`La categoría es ${q.cat}. Haced vuestras apuestas.`);
  await espera(TIEMPO.apuesta, () => activos().length && activos().every(p => p.apuesta != null));
  await preguntaTodos(q, 1, 1);
  const base = new Map(entidades().map(e => [e, Math.max(e.pts, 200)])), pts = new Map();
  jugadores().forEach(p => {
    if (!p.on && !p.r) return;
    const bien = p.r?.v === q.ok; if (bien) p.aciertos++;
    pts.set(p, (bien ? (p.doble ? 2 : 1) : -1) * base.get(ent(p)) * (p.apuesta ?? 0));
  });
  repartir(pts); ganchos.sonido('bien');
  await solucion(q, 1, 1, { rapido: acertantes(q)[0]?.nombre });
}

/* --- partida completa --- */
async function jugar() {
  if (J.enJuego || !jugadores().length) return;
  abortar = false; J.enJuego = true;
  if (pausaDesde) pausar();
  jugadores().forEach(p => { Object.assign(p, { pts: 0, ini: 0, aciertos: 0, aporta: 0, tirado: false, congelado: false, doble: false }); });
  J.equipos.forEach(e => Object.assign(e, { pts: 0, ini: 0, congelado: false, doble: false }));
  if (porEquipos()) barajar(jugadores()).forEach(p => { if (p.eq == null) p.eq = equipoMenor(); });
  const n = DURACION[cfg.duracion], r = cfg.rondas;
  try {
    // test: si en la ronda responden todos a la vez (ahí se gastan el doble y el hielo de la ruleta)
    const plan = [
      r.todos && { test: true, f: async () => { await intro('Todos a una', 'Responden todos. Cuanto más rápido, más puntos.'); await rondaTest(sacar(n)); } },
      r.pulsador && { f: async () => { await intro('El pulsador', 'Responde el primero que pulse. Acertar suma 200, fallar resta 50 y hay rebote.'); await rondaPulsador(sacar(n)); } },
      r.musica && J.canciones.length >= 4 && { test: true, f: async () => { await intro('Dale al play', 'Suena una canción. Adivina cuál es.'); await rondaTest(preguntasMusica(n)); } },
      r.ataque && entidades().length > 1 && { test: true, f: async () => { await intro('Al ataque', 'Los más rápidos en acertar roban puntos, congelan a un rival o doblan su próxima pregunta.'); await rondaAtaque(sacar(n)); } },
      r.retos && { f: rondaRetos },
      r.final && { test: true, final: true, f: async () => { await intro('La apuesta final', 'Una sola pregunta. Apuesta parte de tus puntos antes de verla.'); await rondaFinal(); } }
    ].filter(Boolean);
    for (const [i, x] of plan.entries()) {
      await x.f();
      if (x.final) break;
      const ganador = await marcador(), quedan = plan.slice(i + 1);
      if (r.ruleta && quedan.length) await ruleta(ganador, quedan.some(y => y.test));
    }
    const lista = clasif(), ganan = lista.filter(e => e.pts === lista[0].pts).map(e => e.nombre);
    const mejor = [...jugadores()].sort((a, b) => b.aciertos - a.aciertos)[0];
    J.ronda = null; J.enJuego = false;
    ganchos.sonido('final'); ganchos.voz(`${ganan.length > 1 ? 'Empate entre' : 'Victoria para'} ${ganan.join(' y ')}.`);
    fase('fin', { lista, ganan, mejor });
  } catch (e) {
    J.enJuego = false; J.ronda = null; ganchos.musica('para'); ganchos.voz('');
    if (!(e instanceof Fin)) console.error(e);
    fase('sala');
  }
}
