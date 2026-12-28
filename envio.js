/* Partida sin tele: el móvil que la lleva manda a los demás los trozos de vídeo que van a tocar, si se activa en los ajustes.
   Va directo de móvil a móvil (PeerJS), aparte de la partida: si no llega a tiempo, ese móvil enseña la animación y el juego no espera. */
const Envio = (() => {
  const SEGUNDOS = 32, TOPE = 15e6, TROZO = 16384, LLENO = 512 * 1024, idPeer = c => `pulsa-y-ataca-v2-${c}-video`;
  const pausa = ms => new Promise(r => setTimeout(r, ms));

  /* --- cortar: solo los segundos que se van a ver --- */
  function mira(u) {      // grupos de un trozo de mkv o webm, [posición, segundos], y lo que dura el vídeo si está la cabecera
    const grupos = []; let i = 0, dura = 0;
    const lon = q => { let w = 1; while (w < 9 && !(u[q] & (0x80 >> (w - 1)))) w++; return w; };
    while ((i = u.indexOf(0x1F, i)) >= 0) {      // cada grupo empieza por 1F 43 B6 75 y lleva dentro su hora
      if (u[i + 1] !== 0x43 || u[i + 2] !== 0xB6 || u[i + 3] !== 0x75) { i++; continue; }
      let q = i + 4; q += lon(q); if (u[q] === 0xBF) q += 6;
      if (u[q] === 0xE7) { let t = 0; const n = u[q + 1] & 0x7F; for (let k = 0; k < n; k++) t = t * 256 + u[q + 2 + k]; if (n < 9) grupos.push([i, t / 1000]); }
      i += 4;
    }
    const v = new DataView(u.buffer); for (let q = 0; q < (grupos[0]?.[0] || 0) - 11 && !dura; q++) if (u[q] === 0x44 && u[q + 1] === 0x89) dura = (u[q + 2] === 0x88 ? v.getFloat64(q + 3) : u[q + 2] === 0x84 ? v.getFloat32(q + 3) : 0) / 1000;
    return { grupos, dura };
  }
  function mkv(u) {
    let { grupos, dura } = mira(u); if (!grupos.length) return null;
    dura ||= grupos.at(-1)[1]; const quiero = dura > 90 ? dura * .12 : 0, a = grupos.filter(g => g[1] <= quiero).pop() || grupos[0], z = grupos.find(g => g[1] >= a[1] + SEGUNDOS);
    return { partes: [u.subarray(0, grupos[0][0]), u.subarray(a[0], z ? z[0] : u.length)], ini: a[1] };
  }
  function mp4(u) {      // si el índice va delante se puede mandar solo el principio
    const v = new DataView(u.buffer); let q = 0, indice = 0, dura = 0;
    while (q + 16 < u.length) {
      const n = v.getUint32(q), t = String.fromCharCode(...u.subarray(q + 4, q + 8)), largo = n === 1 ? Number(v.getBigUint64(q + 8)) : n || u.length - q;
      if (t === 'moov') { indice = q + largo; for (let k = q + 8; k < q + 200; k++) if (u[k] === 0x6D && u[k + 1] === 0x76 && u[k + 2] === 0x68 && u[k + 3] === 0x64 && !u[k + 4]) { dura = v.getUint32(k + 20) / v.getUint32(k + 16); break; } }
      if (t === 'mdat') return indice && dura > SEGUNDOS * 1.3 ? { partes: [u.subarray(0, Math.min(u.length, q + Math.ceil(largo * SEGUNDOS * 1.15 / dura)))], ini: 0 } : null;
      if (largo < 8) break; q += largo;
    }
    return null;
  }
  async function corta(f) {
    if (f.size > 200e6) return null; const u = new Uint8Array(await f.arrayBuffer()); let x = null;
    try { x = u[0] === 0x1A && u[1] === 0x45 ? mkv(u) : mp4(u); } catch {}
    x ||= { partes: [u] }; const b = new Blob(x.partes, { type: f.type }); return b.size > TOPE ? null : { blob: b, ini: x.ini };
  }

  // De las canciones, un trozo del centro. En un MP3 se puede empezar en cualquier cuadro: se busca el primero entero y se mide cuántos bytes son.
  const SONAR = 32, KBPS = { 3: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] }, HZ = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  const cuadro = (u, i) => {
    if (u[i] !== 0xFF || (u[i + 1] & 0xE6) !== 0xE2) return null; const v = (u[i + 1] >> 3) & 3, k = (KBPS[v === 3 ? 3 : 2])[u[i + 2] >> 4], hz = HZ[v]?.[(u[i + 2] >> 2) & 3];
    return k && hz ? { largo: Math.floor((v === 3 ? 144 : 72) * k * 1000 / hz) + ((u[i + 2] >> 1) & 1), seg: (v === 3 ? 1152 : 576) / hz } : null;
  };
  // Dónde empieza el primer cuadro bueno y cuántos bytes hacen falta por segundo.
  function mp3(u) {
    for (let i = 0; i < u.length - 4; i++) { let q = i, seg = 0, n = 0, c; while (n < 60 && (c = cuadro(u, q))) { q += c.largo; seg += c.seg; n++; } if (n >= 4) return { i, ritmo: (q - i) / seg }; }
    return null;
  }
  const etiquetaMp3 = u => u[0] === 0x49 && u[1] === 0x44 && u[2] === 0x33 ? 10 + ((u[6] << 21) | (u[7] << 14) | (u[8] << 7) | u[9]) : 0, dondeMp3 = (id3, tam) => Math.floor(id3 + (tam - id3) * .18);
  async function cortaSon(f) {
    const u = new Uint8Array(await f.arrayBuffer()), tipo = f.type || 'audio/mpeg', p = dondeMp3(etiquetaMp3(u), u.length), m = etiquetaMp3(u) || cuadro(u, 0) ? mp3(u.subarray(p, p + 3e5)) : null;
    return m ? new Blob([u.slice(p + m.i, p + m.i + Math.ceil(m.ritmo * SONAR))], { type: 'audio/mpeg' }) : u.length < 12e6 ? new Blob([u], { type: tipo }) : null;
  }
  // Las que han llegado a este móvil. Su clave empieza por «s:».
  const sones = new Map(), esSon = id => id.startsWith('s:'), guardaSon = (id, b) => { sones.set(id, b); while (sones.size > 12) sones.delete(sones.keys().next().value); }, tengo = () => [...VideosPi.recibidos(), ...sones.keys()];

  /* --- el que lleva la partida --- */
  let sala = null;
  function abre(codigo, archivo, alCambiar) {
    cierra(); const S = sala = { codigo, con: new Map(), quiero: [], cortes: new Map(), alCambiar };
    // Un vídeo cada vez y por orden: el que antes toca, antes sale.
    const manda = async (c, x) => {
      if (x.va) return; x.va = true;
      try {
        for (let id; sala === S && c.open && (id = S.quiero.find(q => !x.tiene.has(q) && !x.no.has(q) && (!esSon(q) || x.audio)));) {
          if (!S.cortes.has(id)) S.cortes.set(id, Promise.resolve(archivo(id)).then(f => f && (esSon(id) ? { blob: f } : corta(f))).catch(() => null));
          const k = await S.cortes.get(id); if (!k) { S.cortes.delete(id); x.no.add(id); setTimeout(() => x.no.delete(id), 15000); continue; }      // no se pudo leer: se intenta otra vez luego
          if (!esSon(id)) VideosPi.empieza(id, k.ini); const b = await k.blob.arrayBuffer(), d = c.dataChannel; c.send(JSON.stringify({ id, n: b.byteLength, tipo: k.blob.type, ini: k.ini })); let q = 0;
          for (; q < b.byteLength && c.open && sala === S; q += TROZO) { while (d.bufferedAmount > LLENO && c.open && sala === S) await pausa(25); if (c.open) c.send(b.slice(q, q + TROZO)); }
          if (q < b.byteLength) return; x.no.add(id); const d2 = id; setTimeout(() => { if (!x.tiene.has(d2)) x.no.delete(d2); }, 20000);      // mandado; si no avisa de que lo tiene, se le vuelve a mandar
        }
      } catch {} finally { x.va = false; }
    };
    S.empuja = () => S.con.forEach((x, c) => manda(c, x));
    S.reloj = setInterval(S.empuja, 2000);      // por si un envío se quedó a medias
    (function escucha() {
      if (sala !== S) return; const p = S.p = new Peer(idPeer(codigo), Red.opcionesPeer());
      p.on('connection', c => {
        const x = { tiene: new Set(), no: new Set() };
        c.on('data', t => { let o; try { o = JSON.parse(t); } catch { return; } (o.tengo || []).forEach(id => x.tiene.add(id)); if ('audio' in o) x.audio = o.audio; if (!S.con.has(c)) S.con.set(c, x); S.alCambiar?.(); manda(c, x); });
        const fuera = () => { if (S.con.delete(c)) S.alCambiar?.(); }; c.on('close', fuera); c.on('error', fuera);
      });
      p.on('disconnected', () => setTimeout(() => { if (sala === S && !p.destroyed && p.disconnected) p.reconnect(); }, 3000));
      p.on('error', () => { if (!p.open && !p.disconnected || p.destroyed) { p.destroy(); setTimeout(escucha, 4000); } });
    })();
  }
  function cierra() { const S = sala; sala = null; clearInterval(S?.reloj); S?.p?.destroy(); }

  /* --- los demás --- */
  let cli = null, oye = 0;      // oye: este móvil tiene el altavoz encendido, y entonces recibe también las canciones
  function entra(codigo) {
    if (cli?.codigo === codigo) return; sale(); const S = cli = { codigo, t: performance.now() };
    (function prueba() {
      if (cli !== S) return; const p = S.p = new Peer(Red.opcionesPeer()); let c, o = null, l = [], n = 0, hecho = false;
      const otra = () => { if (hecho) return; hecho = true; p.destroy(); setTimeout(prueba, 5000); };
      p.on('error', otra); p.on('disconnected', () => { if (!c?.open) otra(); }); setTimeout(() => { if (!c?.open) otra(); }, 25000);
      p.on('open', () => {
        if (c) return; c = p.connect(idPeer(codigo), { reliable: true, serialization: 'raw' }); S.c = c; c.on('close', otra); c.on('error', otra);
        c.on('open', () => c.send(JSON.stringify({ tengo: tengo(), audio: oye })));
        c.on('data', async t => {
          if (typeof t === 'string') { try { o = JSON.parse(t); } catch { o = null; } l = []; n = 0; return; }
          if (!o) return; l.push(t); n += t.byteLength ?? t.size; if (n < o.n) return;
          const x = o, b = new Blob(l, { type: x.tipo }); o = null; if (esSon(x.id)) guardaSon(x.id, b); else VideosPi.recibe(x.id, b, x.ini); l = []; c.send(JSON.stringify({ tengo: [x.id] })); alTener(tengo());
        });
      });
    })();
  }
  function sale() { const S = cli; cli = null; pedido = null; S?.p?.destroy(); }
  /* --- desde Drive: con datos móviles dos móviles no pueden hablarse, así que cada uno baja su trozo de la carpeta del que lleva la partida --- */
  let pedido = null, bajando = false, alTener = () => {}; const nace = performance.now();
  async function deDrive(o) {
    pedido = o; if (bajando) return; bajando = true; const mal = {};
    try {
      for (;;) {
        while (cli?.c?.open || performance.now() - (cli?.t || nace) < 4000) { await pausa(1000); if (!pedido) return; }      // si llegan directos no hace falta
        const x = pedido?.l.find(([id]) => !tengo().includes(id) && (mal[id] || 0) < 3); if (!x) return;
        try { const [id, d, llave, tam, nombre] = x, f = { id: d, llave, tam, nombre }; if (esSon(id)) guardaSon(id, await Drive.son(f, pedido.k)); else { const t = await Drive.trozo(f, pedido.k); if (!pedido) return; VideosPi.recibe(id, t.blob, t.ini); } alTener(tengo()); }
        catch (f) { mal[x[0]] = (mal[x[0]] || 0) + 1; alTener(tengo(), String(f?.message || f).slice(0, 90)); await pausa(3000); }
      }
    } finally { bajando = false; }
  }
  return {
    mp3, etiquetaMp3, dondeMp3, SONAR, cortaSon, son: id => sones.get(id), oye(si) { oye = si ? 1 : 0; if (cli?.c?.open) cli.c.send(JSON.stringify({ audio: oye })); },
    deDrive, mira, set alTener(f) { alTener = f; }, corta, abre, cierra, entra, sale, get va() { return !!cli; }, get abierta() { return !!sala; },
    pide(l) { if (sala) { sala.quiero = l; sala.empuja(); } }, get conectados() { return sala?.con.size || 0; },
    listos(id) { let n = 0; sala?.con.forEach(x => { if (x.tiene.has(id)) n++; }); return n; }
  };
})();
