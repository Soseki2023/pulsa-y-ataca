/* Descarga de una carpeta de Google Drive compartida con «cualquier persona con el enlace»: baja lo que falte y lo guarda en este navegador, para jugar sin depender de Drive.
   También vale un almacén propio en Cloudflare (nube/worker.js, y se llena con subir.html): entonces la clave es su dirección, https://….workers.dev.
   Con Drive hace falta una clave de API de Google. La pone quien juega y se queda en su aparato; no está en el repositorio. */
const Drive = (() => {
  const API = 'https://www.googleapis.com/drive/v3/files', CARPETA = 'application/vnd.google-apps.folder', ATAJO = 'application/vnd.google-apps.shortcut', K = 'vuzz_drive';
  const lee = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } }, apunta = o => { try { localStorage.setItem(K, JSON.stringify({ ...lee(), ...o })); } catch {} };
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let corta = null;
  // La dirección del almacén de Cloudflare, o nada si no lo es.
  const nube = t => { const m = String(t || '').trim().toLowerCase().match(/^(?:https:\/\/)?([\w-]+(?:\.[\w-]+)+\.workers\.dev)(?:\/.*)?$/); return m ? 'https://' + m[1] : ''; };
  const urlDe = (f, clave) => nube(clave) ? `${nube(clave)}/a/${encodeURIComponent(f.id)}` : `${API}/${f.id}?${new URLSearchParams({ alt: 'media', supportsAllDrives: 'true', key: clave })}`;
  const idDe = t => (t.match(/\/folders\/([\w-]{10,})/) || t.match(/[?&]id=([\w-]{10,})/) || t.trim().match(/^([\w-]{20,})$/) || [])[1] || '', llaveDe = t => (t.match(/[?&]resourcekey=([\w-]+)/i) || [])[1] || '';
  class Fallo extends Error { constructor(m, sigue) { super(m); this.sigue = sigue; } }
  async function explica(r) {
    let e = {}; try { e = (await r.json()).error || {}; } catch {}
    if (/\.workers\.dev\//.test(r.url)) return new Fallo(typeof e === 'string' ? e : `El almacén de Cloudflare responde con un error (${r.status}).`, r.status === 429 || r.status >= 500 && r.status !== 507);
    const d = JSON.stringify(e);
    if (/API_KEY_INVALID|API key not valid|keyInvalid/i.test(d)) return new Fallo('La clave no es correcta. Cópiala otra vez entera.');
    if (/REFERRER|referer/i.test(d)) return new Fallo(`La clave no admite esta web. En sus restricciones de sitios web pon ${location.origin}/*`);
    if (/SERVICE_DISABLED|accessNotConfigured|has not been used|API_KEY_SERVICE_BLOCKED|are blocked/i.test(d)) return new Fallo('A la clave le falta permiso para Google Drive. Activa «Google Drive API» en tu proyecto, márcala en las restricciones de la clave y espera unos minutos.');
    if (r.status === 404) return new Fallo('No se puede abrir. Compártela como «Cualquier persona con el enlace».');
    if (r.status === 429 || r.status >= 500 || /quota|rateLimit|limitExceeded|automated/i.test(d) || r.status === 403 && !e.errors) return new Fallo('Google ha parado las descargas por un rato.', true);
    return new Fallo(`Google responde con un error (${r.status}${e.message ? ': ' + e.message.slice(0, 120) : ''}).`);
  }
  async function pide(url, llaves, senal, mas) {
    let f; for (const t of [0, 2000, 6000, 15000]) {
      if (t) await espera(t); if (senal.aborted) throw new DOMException('', 'AbortError');
      try { const r = await fetch(url, { signal: senal, headers: { ...(llaves ? { 'X-Goog-Drive-Resource-Keys': llaves } : {}), ...mas } }); if (r.ok) return r; f = await explica(r); if (!f.sigue) throw f; }
      catch (e) { if (e instanceof Fallo && !e.sigue || e.name === 'AbortError') throw e; f = e instanceof Fallo ? e : new Fallo('Se ha cortado la conexión.', true); }
    }
    throw f;
  }
  // Cómo se lee un archivo a trozos: de internet, o del propio aparato al subirlo.
  const lector = (f, clave) => {
    if (f.archivo) return async (a, z) => new Uint8Array(await (a == null ? f.archivo : f.archivo.slice(Math.floor(a), Math.ceil(z))).arrayBuffer());
    const senal = new AbortController().signal; return async (a, z) => {
      const r = await pide(urlDe(f, clave), f.llave && `${f.id}/${f.llave}`, senal, a == null ? {} : { Range: `bytes=${Math.floor(a)}-${Math.min(f.tam, Math.ceil(z)) - 1}` }), b = new Uint8Array(await r.arrayBuffer());
      return a != null && r.status === 200 ? b.slice(Math.floor(a), Math.ceil(z)) : b;
    };
  };
  return {
    lee, apunta, idDe, nube, para() { corta?.abort(); }, get va() { return !!corta; },
    // Lista de archivos de la carpeta y sus subcarpetas: [{ id, llave, nombre, tam }]
    async lista(enlace, clave, avisa) {
      if (nube(enlace)) { corta = new AbortController(); try { const l = await (await pide(nube(enlace) + '/lista', '', corta.signal)).json(); avisa?.(l.length); return l.map(f => ({ id: f.nombre, nombre: f.nombre, tam: f.tam })); } finally { corta = null; } }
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
    // Solo los segundos que se van a ver de un vídeo, sin bajarlo entero: { blob, ini }. Se tantea dónde cae el 12 % (ver mkv en envio.js).
    async trozo(f, clave) {
      const tam = f.tam, SEG = 32, pideTrozo = lector(f, clave);
      const entero = async () => { if (tam > 25e6) throw new Fallo('Ese vídeo es muy grande para mandarlo.'); const x = await Envio.corta(new File([await pideTrozo()], f.nombre, { type: /\.(mp4|m4v|mov)$/i.test(f.nombre) ? 'video/mp4' : 'video/webm' })); if (!x) throw new Fallo('Ese vídeo es muy grande para mandarlo.'); return x; };
      if (tam < 1.3e6 || nube(clave) && tam < 15e6 || !/\.(mkv|webm)$/i.test(f.nombre)) return entero();
      let cab = await pideTrozo(0, 262144), m = Envio.mira(cab); if (!m.grupos.length) { cab = await pideTrozo(0, 2e6); m = Envio.mira(cab); }
      if (!m.grupos.length || !m.dura) return entero();
      const g0 = m.grupos[0][0], ritmo = tam / m.dura, quiero = m.dura > 90 ? m.dura * .12 : 0; let ini = m.grupos[0][1], pos = g0;
      if (quiero) {
        let p = Math.max(g0, (quiero - 5) * ritmo); const mide = Math.max(4e5, ritmo * 8);
        for (let i = 0; i < 4; i++) {
          const g = Envio.mira(await pideTrozo(p, p + mide)).grupos.filter(x => x[1] <= m.dura); if (!g.length) { p = Math.max(g0, p - mide * .9); continue; }
          const a = g.filter(x => x[1] <= quiero).pop() || g[0]; pos = Math.floor(p) + a[0]; ini = a[1];
          if (a[1] > quiero + 1 && p > g0) p = Math.max(g0, p - (a[1] - quiero + 6) * ritmo); else if (g.at(-1) === a && quiero - a[1] > 8) p = Math.floor(p) + a[0] + (quiero - a[1] - 4) * ritmo; else break;
        }
      }
      const partes = [cab.subarray(0, g0)]; let z = pos, hasta = Math.min(tam, pos + ritmo * SEG * 1.1);
      for (let i = 0; i < 3 && z < tam; i++) {
        const b = await pideTrozo(z, hasta); partes.push(b); z = Math.floor(z) + b.length; const g = Envio.mira(b).grupos; if (!b.length || (g.at(-1)?.[1] ?? 0) - ini >= SEG - 8 || m.dura - ini < SEG) break; hasta = Math.min(tam, z + ritmo * 12);
      }
      return { blob: new Blob(partes, { type: 'video/webm' }), ini };
    },
    // Un trozo de una canción, sin bajarla entera (ver cortaSon en envio.js: sale el mismo).
    async son(f, clave) {
      const tam = f.tam, pideTrozo = lector(f, clave);
      if (/\.mp3$/i.test(f.nombre) && !(nube(clave) && tam < 2.5e6)) {      // lo pequeño del almacén ya se subió recortado
        const p = Envio.dondeMp3(Envio.etiquetaMp3(await pideTrozo(0, 10)), tam), a = await pideTrozo(p, p + 3e5), m = Envio.mp3(a);
        if (m) { const falta = m.i + Math.ceil(m.ritmo * Envio.SONAR); return new Blob([a.slice(m.i, falta), ...(falta > a.length && p + a.length < tam ? [await pideTrozo(p + a.length, p + falta)] : [])], { type: 'audio/mpeg' }); }
      }
      if (tam > 12e6) throw new Fallo('Esa canción es muy grande para mandarla.'); return new Blob([await pideTrozo()], { type: 'audio/mpeg' });
    },
    // Baja tres archivos a la vez y se los da a «guarda», de uno en uno, según llegan. Lo ya guardado no se pierde si se corta. avisa(archivos terminados, bytes)
    async baja(l, clave, avisa, guarda) {
      const mio = corta = new AbortController(), senal = mio.signal, r = { bien: 0, mal: [], corte: '' }, bytes = l.map(() => 0); let sig = 0, hechos = 0, ult = 0, turno = Promise.resolve();
      const cuenta = ya => { if (!r.corte && (ya || performance.now() - ult > 250)) { ult = performance.now(); avisa(hechos, bytes.reduce((a, b) => a + b, 0)); } }, para = m => { r.corte ||= m; mio.abort(); };
      const uno = async (f, i) => {
        try {
          const res = await pide(urlDe(f, clave), f.llave && `${f.id}/${f.llave}`, senal), trozos = [], m = res.body.getReader();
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
    },
    // De la lista, se apuntan los vídeos del juego y las canciones: con eso basta para usarlos sin bajarlos.
    guardaLista(l, enlace, clave) {
      const dato = f => ({ id: f.id, llave: f.llave, tam: f.tam, nombre: f.nombre }), vids = {}; for (const f of l) { const id = VideosPi.idDe(f.nombre); if (id && f.tam) vids[id] ||= dato(f); }
      const cans = l.filter(f => f.tam && Canciones.SIRVE.test(f.nombre)).map(dato); apunta({ enlace, clave, vids: Object.keys(vids).length ? vids : null, cans: cans.length ? cans : null }); return { vids, cans };
    },
    // Lo que haya hoy en Cloudflare, sin tener que buscarlo otra vez al subir algo nuevo. Lo que se quitó aquí no vuelve.
    async refresca() {
      const d = lee(), n = nube(d.clave); if (!n || !d.vids && !d.cans) return;
      const l = await Promise.race([this.lista(n, n), espera(6000)]).catch(() => null); if (!l?.length) return; this.guardaLista(l, n, n); apunta({ ...(d.vids ? {} : { vids: null }), ...(d.cans ? {} : { cans: null }) });
    },
    // Enlace privado para otro aparato. Todo va detrás de la almohadilla: esa parte no se manda a ningún servidor.
    paraOtro() { const d = lee(); if (nube(d.clave)) return new URL('./', location.href).href + '#nube=' + nube(d.clave).slice(8); return d.enlace && d.clave ? new URL('./', location.href).href + '#drive=' + btoa(JSON.stringify([idDe(d.enlace), llaveDe(d.enlace), d.clave])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : ''; },
    async deOtro() {
      const n = nube(location.hash.match(/^#nube=([\w.-]+)$/)?.[1]); if (n) { history.replaceState(null, '', location.pathname + location.search); if (confirm('¿Usar en este aparato los vídeos y la música de este enlace?\n\nAcéptalo solo si el enlace es tuyo.')) await this.usa(n, n); return; }
      const t = location.hash.match(/^#drive=([\w-]+)/)?.[1]; if (!t) return; history.replaceState(null, '', location.pathname + location.search);      // que no se quede a la vista ni en el historial
      let id, llave, clave; try { [id, llave, clave] = JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/'))); if (!idDe(id) || !/^[\w-]{4,100}$/.test(clave)) throw 0; } catch { return alert('Ese enlace está incompleto. Cópialo otra vez entero.'); }
      if (!confirm('¿Usar en este aparato la carpeta de Drive de este enlace?\n\nAcéptalo solo si el enlace es tuyo.')) return;
      const enlace = `https://drive.google.com/drive/folders/${id}${llave ? '?resourcekey=' + encodeURIComponent(llave) : ''}`; await this.usa(enlace, clave);
    },
    async usa(enlace, clave) {
      apunta({ enlace, clave });
      try { const { vids, cans } = this.guardaLista(await this.lista(enlace, clave), enlace, clave), x = { v: Object.keys(vids).length, c: cans.length }, y = Medios.lee() || { v: 0, c: 0 }; Medios.apunta(Math.max(x.v, y.v), Math.max(x.c, y.c)); alert(`Listo. ${nube(clave) ? 'En Cloudflare' : 'En Drive'} hay ${Medios.texto(x)}, y ya se pueden usar aquí.`); location.reload(); }
      catch (e) { alert(`${nube(clave) ? 'La dirección ha quedado guardada, pero no se ha podido leer el almacén' : 'La clave ha quedado guardada, pero no se ha podido leer la carpeta'}: ${e.message}`); }
    }
  };
})();
addEventListener('load', () => Drive.deOtro()); addEventListener('hashchange', () => Drive.deOtro());
