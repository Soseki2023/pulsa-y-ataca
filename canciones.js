/* Canciones de la ronda musical: salen del almacén de Cloudflare (nube.js). El nombre del archivo es la respuesta. */
const Canciones = (() => {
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

  // En qué idioma se canta, por el nombre: lo que no parece español cuenta como inglés. La lista de artistas es para los títulos que no lo aclaran.
  const llana = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const AL_REVES = /^(julio iglesias - my way|madonna - la isla bonita|the )/;      // cantadas en inglés aunque no lo parezca
  const PALABRAS = /\b(el|la|los|las|un|una|del|de(?! do)|que|por|para|con|sin|mi|tu|te|le|nos|se|yo|y|es|son|muy|mas|como|cuando|donde|quien|solo|todos|dios|amor|noche|vida|corazon|cancion|quiero|amigos?|en(?! vogue))\b/;
  const ARTISTAS = /^(ana belen|antonio (flores|orozco|vega)|azucar moreno|baron rojo|barricada|burning|camela|camilo sesto|cecilia|complices|danza invisible|david bisbal|duo dinamico|duncan dhu|el (fary|norte|ultimo de la fila|canto del loco)|eros ramazzotti|estopa|extremoduro|fito|franco de vita|hombres g|isabel pantoja|ivan|jarcha|jeanette|joan manuel serrat|joaquin sabina|jose |juan |julio iglesias|kiko veneno|la (guardia|oreja|trampa|union|frontera)|laura pausini|leno|loquillo|los |luis |luz casal|malu|mana|manolo |manzanita|marisol|mecano|medina azahara|melendi|melon diesel|mermelada|miguel |mocedades|monica naranjo|nacha pop|nino bravo|no me pises|objetivo birmania|obus|ole ole|pablo alboran|paloma san basilio|pecos|pedro guerra|pereza|perales|pimpinela|pistones|platero|presuntos|radio futura|raphael|ricchi e poveri|rocio |rosana|rosario|rosendo|seguridad social|siempre asi|siniestro total|ska-p|soda stereo|tahures zurdos|tequila|triana|umberto tozzi|video|zombies)/;
  const idioma = n => { const x = llana(n).replace(/^\d+ /, ''); return !AL_REVES.test(x) && (/[ñ¿¡]/i.test(n) || ARTISTAS.test(x) || PALABRAS.test(x)) ? 'es' : 'en'; };
  // El título pelado: sin artista, número de pista ni paréntesis. Sirve para no ofrecer dos versiones de la misma canción.
  const titulo = n => { const p = n.replace(/^\d{1,2} /, '').replace(/[(\[].*?[)\]]/g, '').split(' - '); return llana(/^\d{1,2} /.test(n) || p.length < 2 ? p[0] : p[1]).replace(/[^a-z0-9]/g, '') || clave(n); };
  const misma = (a, b) => { const x = titulo(a), y = titulo(b); return x === y || Math.min(x.length, y.length) >= 5 && (x.startsWith(y) || y.startsWith(x)); };

  const FUERA = 'vuzz_canciones_no', fuera = () => { try { return JSON.parse(localStorage.getItem(FUERA)) || []; } catch { return []; } }, apunta = l => { try { localStorage.setItem(FUERA, JSON.stringify(l)); } catch {} };
  let dir = '';
  return {
    idioma, misma,
    // Tres nombres para acompañar al bueno: del mismo idioma, sin repetir canción. Si no llega, se completa con las demás.
    falsas(c, todas) {
      const l = barajar(todas), r = [], van = x => ![c, ...r].some(y => misma(x.nombre, y.nombre)), i = idioma(c.nombre);
      for (const x of [...l.filter(x => idioma(x.nombre) === i), ...l.filter(x => idioma(x.nombre) !== i)]) if (r.length < 3 && van(x)) r.push(x);
      return r;
    },
    SIRVE: /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)$/i,
    // Al subirla: el nombre del archivo o, si no dice de quién es, el de su etiqueta.
    nombreDe: async f => { const n = limpiar(deArchivo(f.name)).slice(0, 80); return / - /.test(n) ? n : limpiar(await etiqueta(f).catch(() => null) || n).slice(0, 80); },
    deNube(l, d) {
      dir = d; const no = new Set(fuera()), ya = new Set(), r = [];
      for (const a of l) if (this.SIRVE.test(a)) { const nombre = limpiar(deArchivo(a)).slice(0, 80), c = clave(nombre); if (!c || ya.has(c) || no.has(c)) continue; ya.add(c); r.push({ id: 'c:' + c, nombre, archivo: a }); }
      return r.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    },
    codigo: c => { let h = 5381; for (const x of clave(c.nombre)) h = (h * 33 ^ x.charCodeAt(0)) >>> 0; return 's:' + h.toString(36); },
    // La baja y mira que se oiga. Dice false si no se puede.
    async lista(c) {
      if (c.oida) return true;
      return c.va ||= (async () => { try { c.audio ||= new Blob([await Nube.baja(c.archivo, dir)], { type: 'audio/mpeg' }); return c.oida = await seOye(c.audio); } catch { return false; } finally { c.va = null; } })();
    },
    get quitadas() { return fuera().length; }, noPongas(id) { apunta([...new Set([...fuera(), id.slice(2)])]); }, ponTodas() { apunta([]); }
  };
})();
