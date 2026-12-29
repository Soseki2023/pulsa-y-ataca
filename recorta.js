/* Recorta en el propio aparato los segundos que usa el juego de un vídeo o de una canción, sin volver a codificarlos.
   Lo usa subir.html antes de subir, y el juego para saber en qué segundo empieza lo que baja. */
const Recorta = (() => {
  const SEGUNDOS = 32, TOPE = 15e6;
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

  // Un grupo de mkv puede empezar entre dos imágenes completas, y con lo que hay hasta la siguiente algunos navegadores se atascan (AV1).
  // Esos bloques de vídeo se marcan como relleno, sin mover nada. Devuelve en qué segundo está la primera imagen completa.
  function limpia(u) {
    const num = q => { let w = 1; while (w < 9 && !(u[q] & (0x80 >> (w - 1)))) w++; let n = u[q] & (0xFF >> w); for (let k = 1; k < w; k++) n = n * 256 + u[q + k]; return [n, w]; }, ancho = q => u[q] >= 0x80 ? 1 : u[q] >= 0x40 ? 2 : u[q] >= 0x20 ? 3 : 4;
    const hijos = function* (q, fin) { while (q < fin && q < u.length) { const i = ancho(q), [n, w] = num(q + i), p = q + i + w; let id = 0; for (let k = 0; k < i; k++) id = id * 256 + u[q + k]; yield { q, id, p, fin: p + n }; q = p + n; } }, entero = e => { let t = 0; for (let k = e.p; k < e.fin; k++) t = t * 256 + u[k]; return t; };
    const grupos = mira(u).grupos; if (!grupos.length) return null; let pista = 1;
    for (let q = 0; q < grupos[0][0]; q++) if (u[q] === 0x16 && u[q + 1] === 0x54 && u[q + 2] === 0xAE && u[q + 3] === 0x6B) { const [n, w] = num(q + 4); for (const t of hijos(q + 4 + w, q + 4 + w + n)) if (t.id === 0xAE) { let n1 = 0, tipo = 0; for (const c of hijos(t.p, t.fin)) { if (c.id === 0xD7) n1 = entero(c); if (c.id === 0x83) tipo = entero(c); } if (tipo === 1) { pista = n1; break; } } break; }
    for (const [i, seg] of grupos) {
      const [n, w] = num(i + 4), ini = i + 4 + w; for (const e of hijos(ini, Math.min(u.length, ini + n))) {
        let b = 0, clave = false; if (e.id === 0xA3) { b = e.p; clave = !!(u[b + 3] & 0x80); } else if (e.id === 0xA0) { clave = true; for (const c of hijos(e.p, e.fin)) { if (c.id === 0xA1) b = c.p; if (c.id === 0xFB) clave = false; } } else if ([0x1F43B675, 0x1C53BB6B].includes(e.id)) break;
        if (!b || (u[b] & 0x7F) !== pista) continue; if (clave) return seg + ((u[b + 1] << 24 >> 16) | u[b + 2]) / 1000; u[e.q] = 0xEC;
      }
    }
    return null;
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
  // De un archivo grande se leen solo los trozos que hacen falta. Se tantea dónde cae el 12 % (ver mkv).
  // Si se pide un momento, [desde, hasta], se mira el archivo entero para dar con él.
  async function video(f, momento) {
    const tam = f.size, SEG = SEGUNDOS, pideTrozo = async (a, z) => new Uint8Array(await f.slice(Math.floor(a), Math.ceil(z)).arrayBuffer());
    const entero = async () => { const x = await corta(new File([f], f.name, { type: /\.(mp4|m4v|mov)$/i.test(f.name) ? 'video/mp4' : 'video/webm' })); if (!x) throw new Error('es muy grande y no se puede recortar'); return x.blob; };
    if (momento && !/\.(mkv|webm)$/i.test(f.name)) throw new Error('para elegir el segundo tiene que ser .mkv o .webm');
    if (!momento && tam < 1.3e6 || !/\.(mkv|webm)$/i.test(f.name)) return entero();
    let cab = await pideTrozo(0, 262144), m = mira(cab); if (!m.grupos.length) { cab = await pideTrozo(0, 2e6); m = mira(cab); }
    if (momento) {
      const g = [], LEE = 8e6; for (let p = 0; p < tam; p += LEE) for (const [i, t] of mira(await pideTrozo(p, Math.min(tam, p + LEE + 40))).grupos) if (i < LEE && t >= (g.at(-1)?.[1] ?? 0) && (!m.dura || t <= m.dura)) g.push([p + i, t]);
      const a = g.filter(x => x[1] <= momento[0]).pop(), z = g.find(x => x[1] >= momento[1]); if (!a || momento[0] - a[1] > 15) throw new Error('no llega a ese segundo');
      const b = new Blob([f.slice(0, g[0][0]), f.slice(a[0], z ? z[0] : tam)], { type: 'video/webm' }); if (b.size > TOPE) throw new Error('es muy grande y no se puede recortar'); return b;
    }
    if (!m.grupos.length || !m.dura) return entero();
    const g0 = m.grupos[0][0], ritmo = tam / m.dura, quiero = m.dura > 90 ? m.dura * .12 : 0; let ini = m.grupos[0][1], pos = g0;
    if (quiero) {
      let p = Math.max(g0, (quiero - 5) * ritmo); const mide = Math.max(4e5, ritmo * 8);
      for (let i = 0; i < 4; i++) {
        const g = mira(await pideTrozo(p, p + mide)).grupos.filter(x => x[1] <= m.dura); if (!g.length) { p = Math.max(g0, p - mide * .9); continue; }
        const a = g.filter(x => x[1] <= quiero).pop() || g[0]; pos = Math.floor(p) + a[0]; ini = a[1];
        if (a[1] > quiero + 1 && p > g0) p = Math.max(g0, p - (a[1] - quiero + 6) * ritmo); else if (g.at(-1) === a && quiero - a[1] > 8) p = Math.floor(p) + a[0] + (quiero - a[1] - 4) * ritmo; else break;
      }
    }
    const partes = [cab.subarray(0, g0)]; let z = pos, hasta = Math.min(tam, pos + ritmo * SEG * 1.1);
    for (let i = 0; i < 3 && z < tam; i++) {
      const b = await pideTrozo(z, hasta); partes.push(b); z = Math.floor(z) + b.length; const g = mira(b).grupos; if (!b.length || (g.at(-1)?.[1] ?? 0) - ini >= SEG - 8 || m.dura - ini < SEG) break; hasta = Math.min(tam, z + ritmo * 12);
    }
    return new Blob(partes, { type: 'video/webm' });
  }
  // Lo bajado, listo para ponerlo: { b, t }, con el segundo en que empieza.
  async function prepara(f) { const u = new Uint8Array(await f.arrayBuffer()); if (u[0] !== 0x1A || u[1] !== 0x45) return { b: f, t: (await corta(f))?.ini }; const c = u.slice(), t = limpia(c); return t == null ? { b: f, t: mira(u).grupos[0]?.[1] } : { b: new Blob([c], { type: f.type }), t }; }
  return { video, son: async f => { const b = await cortaSon(f); if (!b) throw new Error('es muy grande y no se puede recortar'); return b; }, prepara, limpia };
})();
