/* Partida sin tele: el móvil que la lleva manda a los demás los trozos de vídeo que van a tocar, si se activa en los ajustes.
   Va directo de móvil a móvil (PeerJS), aparte de la partida: si no llega a tiempo, ese móvil enseña la animación y el juego no espera. */
const Envio = (() => {
  const SEGUNDOS = 32, TOPE = 15e6, TROZO = 16384, LLENO = 512 * 1024, idPeer = c => `pulsa-y-ataca-v2-${c}-video`;
  const pausa = ms => new Promise(r => setTimeout(r, ms));

  /* --- cortar: solo los segundos que se van a ver --- */
  function mkv(u) {
    const grupos = []; let i = 0, dura = 0;
    const lon = q => { let w = 1; while (w < 9 && !(u[q] & (0x80 >> (w - 1)))) w++; return w; };
    while ((i = u.indexOf(0x1F, i)) >= 0) {      // cada grupo empieza por 1F 43 B6 75 y lleva dentro su hora
      if (u[i + 1] !== 0x43 || u[i + 2] !== 0xB6 || u[i + 3] !== 0x75) { i++; continue; }
      let q = i + 4; q += lon(q); if (u[q] === 0xBF) q += 6;
      if (u[q] === 0xE7) { let t = 0; const n = u[q + 1] & 0x7F; for (let k = 0; k < n; k++) t = t * 256 + u[q + 2 + k]; if (n < 9) grupos.push([i, t / 1000]); }
      i += 4;
    }
    if (!grupos.length) return null;
    const v = new DataView(u.buffer); for (let q = 0; q < grupos[0][0] - 11 && !dura; q++) if (u[q] === 0x44 && u[q + 1] === 0x89) dura = (u[q + 2] === 0x88 ? v.getFloat64(q + 3) : u[q + 2] === 0x84 ? v.getFloat32(q + 3) : 0) / 1000;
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

  /* --- el que lleva la partida --- */
  let sala = null;
  function abre(codigo, archivo, alCambiar) {
    cierra(); const S = sala = { codigo, con: new Map(), quiero: [], cortes: new Map(), alCambiar };
    // Un vídeo cada vez y por orden: el que antes toca, antes sale.
    const manda = async (c, x) => {
      if (x.va) return; x.va = true;
      try {
        for (let id; sala === S && c.open && (id = S.quiero.find(q => !x.tiene.has(q) && !x.no.has(q)));) {
          if (!S.cortes.has(id)) S.cortes.set(id, Promise.resolve(archivo(id)).then(f => f && corta(f)).catch(() => null));
          const k = await S.cortes.get(id); if (!k) { S.cortes.delete(id); x.no.add(id); setTimeout(() => x.no.delete(id), 15000); continue; }      // no se pudo leer: se intenta otra vez luego
          VideosPi.empieza(id, k.ini); const b = await k.blob.arrayBuffer(), d = c.dataChannel; c.send(JSON.stringify({ id, n: b.byteLength, tipo: k.blob.type, ini: k.ini })); let q = 0;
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
        c.on('data', t => { let o; try { o = JSON.parse(t); } catch { return; } (o.tengo || []).forEach(id => x.tiene.add(id)); if (!S.con.has(c)) S.con.set(c, x); S.alCambiar?.(); manda(c, x); });
        const fuera = () => { if (S.con.delete(c)) S.alCambiar?.(); }; c.on('close', fuera); c.on('error', fuera);
      });
      p.on('disconnected', () => setTimeout(() => { if (sala === S && !p.destroyed && p.disconnected) p.reconnect(); }, 3000));
      p.on('error', () => { if (!p.open && !p.disconnected || p.destroyed) { p.destroy(); setTimeout(escucha, 4000); } });
    })();
  }
  function cierra() { const S = sala; sala = null; clearInterval(S?.reloj); S?.p?.destroy(); }

  /* --- los demás --- */
  let cli = null;
  function entra(codigo) {
    if (cli?.codigo === codigo) return; sale(); const S = cli = { codigo };
    (function prueba() {
      if (cli !== S) return; const p = S.p = new Peer(Red.opcionesPeer()); let c, o = null, l = [], n = 0, hecho = false;
      const otra = () => { if (hecho) return; hecho = true; p.destroy(); setTimeout(prueba, 5000); };
      p.on('error', otra); p.on('disconnected', () => { if (!c?.open) otra(); }); setTimeout(() => { if (!c?.open) otra(); }, 25000);
      p.on('open', () => {
        if (c) return; c = p.connect(idPeer(codigo), { reliable: true, serialization: 'raw' }); c.on('close', otra); c.on('error', otra);
        c.on('open', () => c.send(JSON.stringify({ tengo: VideosPi.recibidos() })));
        c.on('data', async t => {
          if (typeof t === 'string') { try { o = JSON.parse(t); } catch { o = null; } l = []; n = 0; return; }
          if (!o) return; l.push(t); n += t.byteLength ?? t.size; if (n < o.n) return;
          const x = o; o = null; VideosPi.recibe(x.id, new Blob(l, { type: x.tipo }), x.ini); l = []; c.send(JSON.stringify({ tengo: [x.id] }));
        });
      });
    })();
  }
  function sale() { const S = cli; cli = null; S?.p?.destroy(); }
  /* --- plan B: a quien no le llega (redes que no dejan hablar a los móviles entre sí, iPhone), desde YouTube --- */
  // Se carga encima de la animación y solo se ve cuando arranca; si no puede, se queda la animación.
  let yt = null;
  addEventListener('message', ev => {
    if (!yt || ev.source !== yt.f.contentWindow || !/youtube(-nocookie)?\.com$/.test(new URL(ev.origin).hostname)) return;
    let o; try { o = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data; } catch { return; }
    if (o.event === 'onError') { yt.f.remove(); yt = null; return; }
    const i = o.info || {}, est = o.event === 'onStateChange' ? o.info : i.playerState;
    if (i.duration) yt.dura = i.duration;
    if (est === 1 && !yt.va) { yt.va = true; if (yt.dura > 90) orden('seekTo', [yt.dura * .12, true]); yt.f.classList.add('va'); }
  });
  const dile = x => yt?.f.contentWindow?.postMessage(JSON.stringify(x), 'https://www.youtube-nocookie.com'), orden = (func, args = []) => dile({ event: 'command', func, args });
  function desdeYouTube(caja, id) {
    if (!caja || !id) return; const f = document.createElement('iframe'); f.className = 'yt'; f.allow = 'autoplay; encrypted-media'; f.title = 'Vídeo'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.tabIndex = -1;
    f.src = `https://www.youtube-nocookie.com/embed/${id}?${new URLSearchParams({ autoplay: 1, mute: 1, playsinline: 1, controls: 0, rel: 0, loop: 1, playlist: id, disablekb: 1, fs: 0, iv_load_policy: 3, enablejsapi: 1, origin: location.origin })}`;
    const y = yt = { f, va: false, dura: 0, pausa: false }; f.onload = () => { let n = 0; const t = setInterval(() => { if (yt !== y || y.va || ++n > 40) return clearInterval(t); dile({ event: 'listening', id: 1, channel: 'widget' }); }, 250); }; caja.append(f);
  }
  function pausaYouTube(si) { if (yt?.va && yt.f.isConnected && yt.pausa !== si) { yt.pausa = si; orden(si ? 'pauseVideo' : 'playVideo'); } }
  return {
    desdeYouTube, pausaYouTube, corta, abre, cierra, entra, sale, get va() { return !!cli; }, get abierta() { return !!sala; },
    pide(l) { if (sala) { sala.quiero = l; sala.empuja(); } }, get conectados() { return sala?.con.size || 0; },
    listos(id) { let n = 0; sala?.con.forEach(x => { if (x.tiene.has(id)) n++; }); return n; }
  };
})();
