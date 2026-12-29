/* Canciones de la ronda musical: se guardan en este navegador (IndexedDB) y no salen del aparato. */
const Canciones = (() => {
  let bd = null;
  const abrir = () => bd ||= new Promise((ok, no) => {
    const r = indexedDB.open('pulsa-y-ataca', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('canciones', { keyPath: 'id', autoIncrement: true });
    r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; no(r.error); };
  });
  const orden = async (modo, fn) => {
    const t = (await abrir()).transaction('canciones', modo), r = fn(t.objectStore('canciones'));
    return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); });
  };
  const esAudio = f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i.test(f.name);
  const deArchivo = n => n.replace(/\.[^.]+$/, '').replace(/_/g, ' ').replace(/^\s*\d{1,3}\s*[.\-)]+\s*/, '').replace(/\s+/g, ' ').trim();

  // Título y artista de la etiqueta ID3v2 de un MP3.
  async function etiqueta(f) {
    const c = new Uint8Array(await f.slice(0, 10).arrayBuffer());
    if (String.fromCharCode(...c.slice(0, 3)) !== 'ID3') return null;
    const v = c[3], siete = (b, i) => (b[i] << 21) | (b[i + 1] << 14) | (b[i + 2] << 7) | b[i + 3], total = Math.min(siete(c, 6), 3e6);
    const b = new Uint8Array(await f.slice(10, 10 + total).arrayBuffer()), r = {}, v2 = v === 2, cab = v2 ? 6 : 10;
    let i = 0;
    if (c[5] & 0x40 && !v2) i = v === 4 ? siete(b, 0) : ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) + 4;
    while (i + cab < b.length && b[i]) {
      const id = String.fromCharCode(...b.slice(i, i + (v2 ? 3 : 4)));
      const n = v2 ? (b[i + 3] << 16) | (b[i + 4] << 8) | b[i + 5] : v === 4 ? siete(b, i + 4) : ((b[i + 4] << 24) | (b[i + 5] << 16) | (b[i + 6] << 8) | b[i + 7]) >>> 0;
      if (!/^[A-Z0-9]+$/.test(id) || n < 1 || i + cab + n > b.length) break;
      const campo = { TIT2: 'titulo', TT2: 'titulo', TPE1: 'artista', TP1: 'artista' }[id];
      if (campo) {
        const d = b.slice(i + cab + 1, i + cab + n), cod = ['windows-1252', d[0] === 0xFE ? 'utf-16be' : 'utf-16le', 'utf-16be', 'utf-8'][b[i + cab]] || 'utf-8';
        r[campo] = new TextDecoder(cod).decode(d).replace(/^\uFEFF/, '').split('\0')[0].trim();
      }
      i += cab + n;
    }
    return r.titulo ? (r.artista ? `${r.artista} - ${r.titulo}` : r.titulo) : null;
  }
  // Quita coletillas del nombre: «- Remastered 2003», «(2011 Remaster)», «(Official Video)», «- Single Version»…
  const COLA = /\s*(?:[-–]\s*|[(\[]\s*)(?:\d{4}\s*)?(?:(?:digital(?:ly)?\s*)?re-?master(?:ed|izado|izada)?(?:\s*version)?(?:\s*\d{4})?|(?:official|oficial)[^)\]]*|(?:video|audio)\s*(?:official|oficial)|lyrics?(?:\s*video)?|(?:single|album|radio)\s*(?:version|edit)|radio edit)\s*[)\]]?\s*$/i;
  const limpiar = n => { let x = n, y; while ((y = x.replace(COLA, '').trim()) !== x && y) x = y; return x; };
  const seOye = f => new Promise(r => {
    const a = new Audio(), u = URL.createObjectURL(f), fin = x => { clearTimeout(t); URL.revokeObjectURL(u); r(x); }, t = setTimeout(() => fin(true), 4000);
    a.preload = 'metadata'; a.onloadedmetadata = () => fin(true); a.onerror = () => fin(false); a.src = u;
  });
  const clave = n => n.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

  // Las de una carpeta se llaman como el archivo, para no abrirlos todos. Solo si el nombre no dice de quién es se mira la etiqueta, y se apunta.
  const META = 'vuzz_canciones_meta', FUERA = 'vuzz_canciones_no', apuntes = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } }, apunta = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let suyas = [], deDrive = [];
  return {
    nombreDe: async f => { const n = limpiar(deArchivo(f.name)).slice(0, 80); return / - /.test(n) ? n : limpiar(await etiqueta(f).catch(() => null) || n).slice(0, 80); },
    SIRVE: /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)$/i,
    deCarpeta(l) {
      const meta = Object.fromEntries(Object.entries(apuntes(META, {})).map(([k, v]) => [k.split('|')[0], v])), fuera = new Set(apuntes(FUERA, [])), ya = new Set(), sale = [];
      for (const f of l) {
        const nombre = meta[f.name] || limpiar(deArchivo(f.name)).slice(0, 80), c = clave(nombre); if (!c || ya.has(c)) continue;
        ya.add(c); if (!fuera.has(c)) sale.push({ id: 'c:' + c, nombre, ficha: f, sabida: !!meta[f.name] || / - /.test(nombre) });
      }
      suyas = sale; return sale.length;
    },
    // Las de la carpeta de Drive que no estén ya aquí: de cada una se baja solo un trozo cuando va a sonar.
    conDrive(l, clv) {
      const fuera = new Set(apuntes(FUERA, [])), ya = new Set(); deDrive = [];
      for (const f of l || []) { const nombre = limpiar(deArchivo(f.nombre)).slice(0, 80), c = clave(nombre); if (!c || ya.has(c) || fuera.has(c)) continue; ya.add(c); deDrive.push({ id: 'c:' + c, nombre, sabida: true, deDrive: true, drive: f, ficha: { name: f.nombre, abre: async () => new File([await Drive.son(f, clv)], f.nombre, { type: 'audio/mpeg' }) } }); }
    },
    codigo: c => { let h = 5381; for (const x of clave(c.nombre)) h = (h * 33 ^ x.charCodeAt(0)) >>> 0; return 's:' + h.toString(36); },
    // Va abriéndolas de fondo, para que al tocarles suenen al momento.
    prepara() {
      const son = suyas; return abreVarios(son, 3, () => suyas === son, async (c, f) => {
        if (c.sabida) return void (c.audio = f);
        const t = await etiqueta(f).catch(() => null); c.audio = f; c.sabida = true; if (t) { c.nombre = limpiar(t).slice(0, 80); apunta(META, { ...apuntes(META, {}), [c.ficha.name]: c.nombre }); }
      });
    },
    // En el móvil se lee entera solo la que va a sonar. Si el nombre no dice de quién es, se mira la etiqueta.
    async carga(c, urge) {
      if (!c.ficha || c.audio) return; const [f, b] = await leeEntero(c.ficha, urge), a = new File([b], f.name, { type: f.type });
      if (!c.sabida) { const t = await etiqueta(a).catch(() => null); c.sabida = true; if (t) { c.nombre = limpiar(t).slice(0, 80); apunta(META, { ...apuntes(META, {}), [c.ficha.name]: c.nombre }); } }
      c.audio = a;
    },
    // Lista para sonar, o false si no se puede.
    async lista(c) { if (!c.ficha || c.oida) return true; try { await conTope(this.carga(c, true), 15000); return c.oida = await seOye(c.audio); } catch { return false; } },
    driveAntes: false,      // en el móvil, para no leer la carpeta si no hace falta
    async juntas() {
      const l = [], por = new Map(), de = new Map(deDrive.flatMap(c => [[c.drive.nombre, c], [clave(c.nombre), c]]));
      for (const c of this.driveAntes && deDrive.length ? [...await this.todas(), ...deDrive, ...suyas.filter(c => !de.has(c.ficha?.name))] : [...suyas, ...await this.todas(), ...deDrive]) { const k = clave(c.nombre); if (por.has(k)) continue; por.set(k, c); c.drive ||= (de.get(c.ficha?.name) || de.get(k))?.drive; if (c.drive) por.set(clave(limpiar(deArchivo(c.drive.nombre))), c); l.push(c); }
      return l.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    },
    async repetidas() { const ya = new Set(suyas.map(c => clave(c.nombre))); return (await this.todas()).filter(c => ya.has(clave(c.nombre))); },
    noPongas(id) { apunta(FUERA, [...new Set([...apuntes(FUERA, []), id.slice(2)])]); suyas = suyas.filter(c => c.id !== id); deDrive = deDrive.filter(c => c.id !== id); },
    get deLaCarpeta() { return suyas.length; },
    sueltaCarpeta() { suyas = []; apunta(FUERA, []); },
    todas: async () => (await orden('readonly', s => s.getAll())).map(c => ({ ...c, nombre: limpiar(c.nombre) })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
    quitar: id => orden('readwrite', s => s.delete(id)),
    vaciar: () => orden('readwrite', s => s.clear()),
    async anadir(archivos, avance) {
      const l = [...archivos].filter(esAudio), ya = new Set((await this.todas()).map(c => clave(c.nombre))), r = { nuevas: 0, repetidas: 0, malas: 0, lleno: false };
      navigator.storage?.persist?.().catch(() => {});
      for (const [i, x] of l.entries()) {
        avance?.(i + 1, l.length); let f = x; const facil = limpiar(deArchivo(x.name)).slice(0, 80);
        if (x.abre && / - /.test(facil) && ya.has(clave(facil))) { r.repetidas++; continue; }      // ya estaba: ni se lee
        if (x.abre) try { const [y, b] = await leeEntero(x, true).catch(() => leeEntero(x, true)); f = new File([b], y.name, { type: y.type }); } catch { r.malas++; continue; }
        const nombre = limpiar((await etiqueta(f).catch(() => null)) || deArchivo(f.name)).slice(0, 80);
        if (!nombre || ya.has(clave(nombre))) { r.repetidas++; continue; }
        if (!await seOye(f)) { r.malas++; continue; }
        try { const audio = new Blob([await f.arrayBuffer()], { type: f.type || 'audio/mpeg' }); await orden('readwrite', s => s.add({ nombre, audio })); }
        catch (e) { if (e?.name === 'QuotaExceededError') { r.lleno = true; break; } r.malas++; continue; }
        ya.add(clave(nombre)); r.nuevas++;
      }
      r.nada = !l.length; return r;
    }
  };
})();
