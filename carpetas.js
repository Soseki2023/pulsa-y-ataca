/* Carpetas de música y vídeos que se usan sin copiarlas: se guarda el permiso a la carpeta y los archivos se leen de ella en el momento.
   Lo tienen Chrome y Edge en ordenador y Android. En los demás, los archivos se copian al navegador (canciones.js y videospi.js). */
const Carpetas = (() => {
  let bd = null; const vale = 'showDirectoryPicker' in window, tengo = {}, falta = {};      // por tipo, lista de carpetas abiertas y de las que esperan permiso
  const abrir = () => bd ||= new Promise((ok, no) => { const r = indexedDB.open('vuzz-carpetas', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; no(r.error); }; });
  const orden = async (modo, fn) => { const t = (await abrir()).transaction('c', modo), r = fn(t.objectStore('c')); return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  // Todo lo de una carpeta, de una vez: no se entra en las subcarpetas con la lista a medias, que en Android puede cortarse.
  async function contenido(d) {
    let e; for (const t of [0, 200, 700]) { if (t) await pausa(t); try { const l = []; for await (const [n, h] of d.entries()) l.push([n, h]); return l; } catch (x) { e = x; } } throw e;
  }
  async function archivos(dirs, sirve, avisa) {
    const manos = [], l = [], mal = [], ya = new Set(); let fallos = 0, subs = 0;
    const entra = async (d, hondo, ruta) => {
      for (const [n, h] of await contenido(d)) {
        if (n.startsWith('.')) continue;
        if (h.kind === 'file') { if (sirve.test(n)) manos.push(h); continue; }
        if (hondo > 5) continue; subs++; const antes = manos.length;
        let bien = await entra(h, hondo + 1, ruta + n + '/').then(() => true, () => false);
        if (!bien || manos.length === antes) bien = await d.getDirectoryHandle(n).then(o => entra(o, hondo + 1, ruta + n + '/')).then(() => true, () => bien);      // otra forma de abrirla
        if (!bien) mal.push(ruta + n);
      }
    };
    for (const d of dirs) await entra(d, 0, '');
    for (let i = 0; i < manos.length; i += 6) {      // de pocos en pocos y con más intentos: pedirlos todos a la vez puede fallar
      avisa?.(Math.min(i + 6, manos.length), manos.length);
      const f = await Promise.all(manos.slice(i, i + 6).map(async h => { for (const t of [0, 150, 600]) { if (t) await pausa(t); try { return await h.getFile(); } catch {} } fallos++; return null; }));
      for (const x of f) { const k = x && `${x.name}|${x.size}|${x.lastModified}`; if (x && !ya.has(k)) { ya.add(k); l.push(x); } }
    }
    return Object.assign(l, { fallos, subs, mal: [...new Set(mal)] });
  }
  const guarda = t => orden('readwrite', s => s.put([...(tengo[t] || []), ...(falta[t] || [])], t)).catch(() => {});
  return {
    vale, nombre: t => [...(tengo[t] || []), ...(falta[t] || [])].map(d => d.name).join('», «'), falta: t => !!falta[t]?.length, tengo: t => !!tengo[t]?.length,
    // Abre el selector y suma la carpeta a las que hubiera. Devuelve los archivos de todas, o null si se cancela.
    async elegir(t, sirve, avisa) {
      let d; try { d = await showDirectoryPicker({ id: 'vuzz-' + t, mode: 'read' }); } catch (e) { if (e?.name === 'AbortError') return null; throw e; }
      const otras = []; for (const x of tengo[t] || []) if (!await x.isSameEntry(d).catch(() => false)) otras.push(x);
      const l = await archivos([...otras, d], sirve, avisa); if (l.length || l.mal.length) { tengo[t] = [...otras, d]; await guarda(t); } return l;
    },
    // Las carpetas de la última vez. Sin «pedir», solo si el navegador conserva el permiso; pedirlo necesita un toque.
    async recupera(t, sirve, pedir) {
      if (!vale) return [];
      try {
        const todas = tengo[t]?.length || falta[t]?.length ? [...(tengo[t] || []), ...(falta[t] || [])] : [await orden('readonly', s => s.get(t))].flat().filter(Boolean), si = [], no = [];
        for (const d of todas) { let p = await d.queryPermission({ mode: 'read' }); if (p !== 'granted' && pedir) p = await d.requestPermission({ mode: 'read' }).catch(() => 'prompt'); (p === 'granted' ? si : no).push(d); }
        tengo[t] = si; falta[t] = no; return si.length ? await archivos(si, sirve) : [];
      } catch { return []; }
    },
    async olvida(t) { delete tengo[t]; delete falta[t]; await orden('readwrite', s => s.delete(t)).catch(() => {}); }
  };
})();
