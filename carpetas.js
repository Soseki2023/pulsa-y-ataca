/* Carpetas de música y vídeos que se usan sin copiarlas: se guarda el permiso a la carpeta y los archivos se leen de ella en el momento.
   Lo tienen Chrome y Edge en ordenador y Android. En los demás, los archivos se copian al navegador (canciones.js y videospi.js). */
const Carpetas = (() => {
  let bd = null; const vale = 'showDirectoryPicker' in window, tengo = {}, falta = {}, mirando = {};      // por tipo: carpetas abiertas, con sus archivos ya leídos {d, l}, y las que hay que volver a abrir
  const abrir = () => bd ||= new Promise((ok, no) => { const r = indexedDB.open('vuzz-carpetas', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; no(r.error); }; });
  const orden = async (modo, fn) => { const t = (await abrir()).transaction('c', modo), r = fn(t.objectStore('c')); return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  // Todo lo de una carpeta, de una vez: no se entra en las subcarpetas con la lista a medias, que en Android puede cortarse.
  async function contenido(d, veces = [0, 200, 700]) {
    let e; for (const t of veces) { if (t) await pausa(t); try { const l = []; for await (const [n, h] of d.entries()) l.push([n, h]); return l; } catch (x) { e = x; } } throw e;
  }
  async function archivos(dir, sirve, avisa) {
    const manos = [], l = [], mal = [], ya = new Set(); let fallos = 0, subs = 0;
    const entra = async (d, hondo, ruta) => {
      const hay = await contenido(d);
      for (const [n, h] of hay) {
        if (n.startsWith('.')) continue;
        if (h.kind === 'file') { if (sirve.test(n)) manos.push(h); continue; }
        if (hondo > 5) continue; subs++;
        let bien = await entra(h, hondo + 1, ruta + n + '/').then(x => x > 0 || null, () => false);      // null: parece vacía
        if (!bien) bien = await d.getDirectoryHandle(n).then(o => entra(o, hondo + 1, ruta + n + '/')).then(() => true, () => bien);      // otra forma de abrirla
        if (bien === false) mal.push(ruta + n);
      }
      return hay.length;
    };
    await entra(dir, 0, '');
    for (let i = 0; i < manos.length; i += 12) {      // de pocos en pocos y con más intentos: pedirlos todos a la vez puede fallar
      avisa?.(Math.min(i + 12, manos.length), manos.length);
      const f = await Promise.all(manos.slice(i, i + 12).map(async h => { for (const t of [0, 150, 600]) { if (t) await pausa(t); try { return await h.getFile(); } catch {} } fallos++; return null; }));
      for (const x of f) { const k = x && `${x.name}|${x.size}|${x.lastModified}`; if (x && !ya.has(k)) { ya.add(k); l.push(x); } }
    }
    return Object.assign(l, { fallos, subs, mal: [...new Set(mal)] });
  }
  const guarda = t => orden('readwrite', s => s.put([...(tengo[t] || []).map(x => x.d), ...(falta[t] || [])], t)).catch(() => {});
  const misma = async (a, b) => a === b || await a.isSameEntry(b).catch(() => false);
  // Los archivos de todas las abiertas. Cada carpeta se lee una vez: Chrome de Android puede no dejar volver a leerla.
  function suma(t) {
    const l = [], ya = new Set(); l.fallos = l.subs = 0; l.mal = []; l.carpetas = (tengo[t] || []).length;
    for (const x of tengo[t] || []) { l.fallos += x.l.fallos; l.subs += x.l.subs; l.mal.push(...x.l.mal); for (const f of x.l) { const k = `${f.name}|${f.size}|${f.lastModified}`; if (!ya.has(k)) { ya.add(k); l.push(f); } } }
    l.mal = l.mal.filter(m => !tengo[t].some(x => x.d.name === m.split('/').pop()));      // las que ya se han elegido aparte
    return l;
  }
  async function mete(t, d, l) {
    const quedan = async (lista, de) => { const r = []; for (const x of lista || []) if (!await misma(de(x), d)) r.push(x); return r; };
    tengo[t] = [...await quedan(tengo[t], x => x.d), { d, l }]; falta[t] = await quedan(falta[t], x => x); await guarda(t);
  }
  const elige = async (t, desde) => { try { return await showDirectoryPicker({ id: 'vuzz-' + t, mode: 'read', ...(desde ? { startIn: desde } : {}) }); } catch (e) { if (e?.name === 'AbortError') return null; throw e; } };
  return {
    vale, falta: t => !mirando[t] && !!falta[t]?.length, tengo: t => !!tengo[t]?.length,
    nombre: t => [...(tengo[t] || []).map(x => x.d), ...(falta[t] || [])].map(d => d.name).join('», «'), abiertas: t => (tengo[t] || []).map(x => x.d.name).join('», «'), cerradas: t => (falta[t] || []).map(d => d.name).join('», «'),
    // Abre el selector y suma la carpeta a las que hubiera. Devuelve los archivos de todas, o null si se cancela.
    async elegir(t, sirve, avisa) {
      const d = await elige(t); if (!d) return null;
      await mirando[t]; const l = await archivos(d, sirve, avisa); if (l.length || l.mal.length) { await mete(t, d, l); return suma(t); } return Object.assign(suma(t), { vacia: d.name });
    },
    // Las carpetas de la última vez. No se fía del permiso que diga el navegador: prueba a leerlas.
    // Con «pedir» (hace falta un toque) pide permiso y, si no basta, abre el selector en esa carpeta.
    async recupera(t, sirve, pedir, avisa) {
      if (!vale) return [];
      if (pedir) return this.reabre(t, sirve, pedir, avisa);
      try { return await (mirando[t] = this.reabre(t, sirve, pedir, avisa)); } finally { delete mirando[t]; }      // mientras se mira no se dice que falte
    },
    async reabre(t, sirve, pedir, avisa) {
      if (!tengo[t] && !falta[t]) falta[t] = [await orden('readonly', s => s.get(t)).catch(() => null)].flat().filter(Boolean);
      for (const d of [...(falta[t] || [])]) {
        const lee = async () => { await contenido(d, [0]); return archivos(d, sirve, avisa); };
        let l = await lee().catch(() => null);
        if (!l && pedir && await d.requestPermission?.({ mode: 'read' }).catch(() => '') === 'granted') l = await lee().catch(() => null);
        if (l) { await mete(t, d, l); continue; }
        if (!pedir) continue;
        const n = await elige(t, d).catch(() => elige(t)); if (!n) break;
        const m = await archivos(n, sirve, avisa); if (!m.length) return Object.assign(suma(t), { vacia: n.name });
        await mete(t, n, m); if (n.name === d.name) falta[t] = falta[t].filter(x => x !== d); await guarda(t); break;      // el selector necesita un toque por carpeta
      }
      return suma(t);
    },
    async olvida(t) { delete tengo[t]; delete falta[t]; await orden('readwrite', s => s.delete(t)).catch(() => {}); }
  };
})();
