/* Carpetas de música y vídeos que se usan sin copiarlas: se guarda el permiso a la carpeta y los archivos se leen de ella en el momento.
   Lo tienen Chrome y Edge en ordenador y Android. En los demás, los archivos se copian al navegador (canciones.js y videospi.js). */
const Carpetas = (() => {
  let bd = null; const vale = 'showDirectoryPicker' in window, tengo = {}, falta = {};
  const abrir = () => bd ||= new Promise((ok, no) => { const r = indexedDB.open('vuzz-carpetas', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; no(r.error); }; });
  const orden = async (modo, fn) => { const t = (await abrir()).transaction('c', modo), r = fn(t.objectStore('c')); return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
  // De pocos en pocos y con otro intento: en Android, pedirlos todos a la vez puede fallar.
  async function archivos(dir, sirve, avisa) {
    const manos = [], l = []; let fallos = 0;
    const mira = async (d, hondo) => { for await (const h of d.values()) { if (h.kind === 'directory') { if (hondo < 5) await mira(h, hondo + 1).catch(() => {}); } else if (sirve.test(h.name) && !h.name.startsWith('.')) manos.push(h); } };
    await mira(dir, 0);
    for (let i = 0; i < manos.length; i += 6) {
      avisa?.(Math.min(i + 6, manos.length), manos.length);
      l.push(...(await Promise.all(manos.slice(i, i + 6).map(async h => { for (const t of [0, 150, 600]) { if (t) await new Promise(r => setTimeout(r, t)); try { return await h.getFile(); } catch {} } fallos++; return null; }))).filter(Boolean));
    }
    l.fallos = fallos; return l;
  }
  return {
    vale, nombre: t => (tengo[t] || falta[t])?.name || '', falta: t => !!falta[t], tengo: t => !!tengo[t],
    // Abre el selector. Devuelve los archivos, o null si se cancela.
    async elegir(t, sirve, avisa) {
      let d; try { d = await showDirectoryPicker({ id: 'vuzz-' + t, mode: 'read' }); } catch (e) { if (e?.name === 'AbortError') return null; throw e; }
      const l = await archivos(d, sirve, avisa); if (l.length) { tengo[t] = d; delete falta[t]; await orden('readwrite', s => s.put(d, t)).catch(() => {}); } return l;
    },
    // La carpeta de la última vez. Sin «pedir», solo si el navegador conserva el permiso; pedirlo necesita un toque.
    async recupera(t, sirve, pedir) {
      if (!vale) return [];
      try {
        const d = falta[t] || await orden('readonly', s => s.get(t)); if (!d) return [];
        let p = await d.queryPermission({ mode: 'read' }); if (p !== 'granted' && pedir) p = await d.requestPermission({ mode: 'read' });
        if (p !== 'granted') { falta[t] = d; return []; }
        const l = await archivos(d, sirve); tengo[t] = d; delete falta[t]; return l;
      } catch { return []; }
    },
    async olvida(t) { delete tengo[t]; delete falta[t]; await orden('readwrite', s => s.delete(t)).catch(() => {}); }
  };
})();
