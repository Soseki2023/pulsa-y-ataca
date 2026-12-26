/* Descarga de una carpeta de Google Drive compartida con «cualquier persona con el enlace»: baja lo que falte y lo guarda en este navegador, para jugar sin depender de Drive.
   Hace falta una clave de API de Google. La pone quien juega y se queda en su aparato; no está en el repositorio. */
const Drive = (() => {
  const API = 'https://www.googleapis.com/drive/v3/files', CARPETA = 'application/vnd.google-apps.folder', ATAJO = 'application/vnd.google-apps.shortcut', K = 'vuzz_drive';
  const lee = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } }, apunta = o => { try { localStorage.setItem(K, JSON.stringify({ ...lee(), ...o })); } catch {} };
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let corta = null;
  const idDe = t => (t.match(/\/folders\/([\w-]{10,})/) || t.match(/[?&]id=([\w-]{10,})/) || t.trim().match(/^([\w-]{20,})$/) || [])[1] || '', llaveDe = t => (t.match(/[?&]resourcekey=([\w-]+)/i) || [])[1] || '';
  class Fallo extends Error { constructor(m, sigue) { super(m); this.sigue = sigue; } }
  async function explica(r) {
    let e = {}; try { e = (await r.json()).error || {}; } catch {}
    const d = JSON.stringify(e);
    if (/API_KEY_INVALID|API key not valid|keyInvalid/i.test(d)) return new Fallo('La clave no es correcta. Cópiala otra vez entera.');
    if (/REFERRER|referer/i.test(d)) return new Fallo(`La clave no admite esta web. En sus restricciones de sitios web pon ${location.origin}/*`);
    if (/SERVICE_DISABLED|accessNotConfigured|has not been used|API_KEY_SERVICE_BLOCKED|are blocked/i.test(d)) return new Fallo('A la clave le falta permiso para Google Drive. Activa «Google Drive API» en tu proyecto, márcala en las restricciones de la clave y espera unos minutos.');
    if (r.status === 404) return new Fallo('No se puede abrir. Compártela como «Cualquier persona con el enlace».');
    if (r.status === 429 || r.status >= 500 || /quota|rateLimit|limitExceeded|automated/i.test(d) || r.status === 403 && !e.errors) return new Fallo('Google ha parado las descargas por un rato.', true);
    return new Fallo(`Google responde con un error (${r.status}${e.message ? ': ' + e.message.slice(0, 120) : ''}).`);
  }
  async function pide(url, llaves, senal) {
    let f; for (const t of [0, 2000, 6000, 15000]) {
      if (t) await espera(t); if (senal.aborted) throw new DOMException('', 'AbortError');
      try { const r = await fetch(url, { signal: senal, ...(llaves ? { headers: { 'X-Goog-Drive-Resource-Keys': llaves } } : {}) }); if (r.ok) return r; f = await explica(r); if (!f.sigue) throw f; }
      catch (e) { if (e instanceof Fallo && !e.sigue || e.name === 'AbortError') throw e; f = e instanceof Fallo ? e : new Fallo('Se ha cortado la conexión.', true); }
    }
    throw f;
  }
  return {
    lee, apunta, idDe, para() { corta?.abort(); }, get va() { return !!corta; },
    // Lista de archivos de la carpeta y sus subcarpetas: [{ id, llave, nombre, tam }]
    async lista(enlace, clave, avisa) {
      const id = idDe(enlace); if (!id) throw new Fallo('Eso no parece el enlace de una carpeta de Drive.'); if (!clave) throw new Fallo('Falta la clave de Google.');
      corta = new AbortController(); const senal = corta.signal, l = [], vistas = new Set();
      try {
        const cola = [{ id, llave: llaveDe(enlace) }];
        while (cola.length) {
          const c = cola.shift(); if (vistas.has(c.id) || vistas.size > 200) continue; vistas.add(c.id); let pag = '';
          do {
            const q = new URLSearchParams({ q: `'${c.id}' in parents and trashed = false`, fields: 'nextPageToken,files(id,name,mimeType,size,resourceKey,shortcutDetails)', pageSize: '1000', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true', key: clave }); if (pag) q.set('pageToken', pag);
            const r = await (await pide(`${API}?${q}`, c.llave && `${c.id}/${c.llave}`, senal)).json(); pag = r.nextPageToken || '';
            for (const f of r.files || []) {
              const at = f.mimeType === ATAJO && f.shortcutDetails, x = { id: at ? at.targetId : f.id, llave: at ? at.targetResourceKey : f.resourceKey, tipo: at ? at.targetMimeType : f.mimeType };
              if (x.tipo === CARPETA) cola.push(x); else l.push({ id: x.id, llave: x.llave, nombre: f.name, tam: +f.size || 0 });
            }
            avisa?.(l.length);
          } while (pag);
        }
        return l;
      } finally { corta = null; }
    },
    // Baja tres archivos a la vez y se los da a «guarda», de uno en uno, según llegan. Lo ya guardado no se pierde si se corta. avisa(archivos terminados, bytes)
    async baja(l, clave, avisa, guarda) {
      const mio = corta = new AbortController(), senal = mio.signal, r = { bien: 0, mal: [], corte: '' }, bytes = l.map(() => 0); let sig = 0, hechos = 0, ult = 0, turno = Promise.resolve();
      const cuenta = ya => { if (!r.corte && (ya || performance.now() - ult > 250)) { ult = performance.now(); avisa(hechos, bytes.reduce((a, b) => a + b, 0)); } }, para = m => { r.corte ||= m; mio.abort(); };
      const uno = async (f, i) => {
        try {
          const res = await pide(`${API}/${f.id}?${new URLSearchParams({ alt: 'media', supportsAllDrives: 'true', key: clave })}`, f.llave && `${f.id}/${f.llave}`, senal), trozos = [], m = res.body.getReader();
          for (;;) { const { done, value } = await m.read(); if (done) break; trozos.push(value); bytes[i] += value.length; cuenta(); }
          if (f.tam && bytes[i] < f.tam) throw new Fallo('Se ha cortado la conexión.', true);
          const g = turno.then(() => r.corte ? 'no' : guarda(new File(trozos, f.nombre), f)); turno = g.catch(() => {});
          const x = await g; if (x === 'lleno') return para('No queda sitio en este navegador.'); if (x !== 'no') r.bien++;
        } catch (e) {
          if (r.corte) return; if (e.name === 'AbortError') return para('Parada.');
          r.mal.push(f.nombre); if (r.mal.length >= 3 && (!r.bien || e instanceof Fallo && e.sigue)) para(e.message);
        }
        hechos++; cuenta(true);
      };
      try {
        cuenta(true);
        await Promise.all([0, 1, 2].map(async () => { while (sig < l.length && !r.corte) { const i = sig++; await uno(l[i], i); } }));
        await turno; return r;
      } finally { corta = null; }
    }
  };
})();
