/* Vídeos y canciones: salen de un almacén propio en Cloudflare (nube/worker.js), que se llena desde subir.html. No hay otra fuente.
   Sin tocar nada se usa el almacén de FIJA. En un aparato se puede poner otro, o ninguno. */
const Nube = (() => {
  const FIJA = 'https://vuzz.soseki-dlopez.workers.dev', K = 'vuzz_nube', leeK = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, pausa = ms => new Promise(r => setTimeout(r, ms));
  // La dirección bien escrita, o nada si no lo es.
  const dir = t => { const m = String(t || '').trim().toLowerCase().match(/^(?:https:\/\/)?([\w-]+(?:\.[\w-]+)+\.workers\.dev)(?:\/.*)?$/); return m ? 'https://' + m[1] : ''; };
  // Hasta la versión 89 se guardaba junto a la clave de Google. Se pasa la dirección y se borra lo demás.
  try { const v = leeK('vuzz_drive'); if (dir(v.clave) && !leeK(K).dir) localStorage.setItem(K, JSON.stringify({ dir: dir(v.clave), l: [...Object.values(v.vids || {}), ...(v.cans || [])].map(f => f.nombre) })); for (const k of ['vuzz_drive', 'vuzz_canciones_meta', 'vuzz_sin_videos', 'vuzz_sin_musica', 'pya_musica_pi']) localStorage.removeItem(k); } catch {}
  async function pide(url) {
    let e; for (const t of [0, 1500, 5000]) {
      if (t) await pausa(t); let r; try { r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout?.(45000) }); if (r.ok) return r; } catch { e = new Error('no hay conexión con Server'); continue; }
      e = new Error((await r.json().catch(() => ({}))).error || (r.status === 429 ? 'Server ha llegado al límite de hoy' : `Server responde con un error (${r.status})`)); if (r.status < 500 && r.status !== 429) break;
    } throw e;
  }
  const VIEJAS = ['vuzz-videos', 'pulsa-y-ataca', 'vuzz-carpetas'];
  return {
    dir, fija: FIJA, get es() { const k = leeK(K); return k.no ? '' : dir(k.dir) || FIJA; }, get archivos() { return this.es ? leeK(K).l || [] : []; },
    // Lo que ocupa todo, de los 10 GB gratuitos.
    get ocupa() { const n = this.es ? leeK(K).tam : 0; return n ? `${n > 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' GB' : Math.round(n / 1e6) + ' MB'} de 10 GB` : ''; },
    lista: async d => (await pide(d + '/lista')).json(),
    baja: async (nombre, d) => { const r = await pide(`${dir(d)}/a/${encodeURIComponent(nombre)}`); return r.blob(); },
    guarda(d, l) { try { localStorage.setItem(K, JSON.stringify({ dir: d, l: l.map(f => f.nombre), tam: l.reduce((a, f) => a + (f.tam || 0), 0) })); } catch {} const x = this.cuenta(l.map(f => f.nombre)); Medios.apunta(x.v, x.c); return x; },
    olvida() { try { localStorage.setItem(K, '{"no":true}'); } catch {} Medios.apunta(0, 0); },
    cuenta: l => ({ v: new Set(l.map(VideosPi.idDe).filter(Boolean)).size, c: l.filter(n => Canciones.SIRVE.test(n)).length }),
    async conecta(d) { return this.guarda(d, await this.lista(d)); },
    // Al abrir el juego se mira si se ha subido algo más. Sin conexión vale la última lista.
    async refresca() { const d = this.es; if (d) await Promise.race([this.conecta(d), pausa(6000)]).catch(() => {}); },
    // Enlace privado para otro aparato. La dirección va detrás de la almohadilla: esa parte no se manda a ningún servidor.
    enlace: d => new URL('./', location.href).href + '#nube=' + d.slice(8),
    async deEnlace() {
      const d = dir(location.hash.match(/^#nube=([\w.-]+)$/)?.[1]); if (!d) return; history.replaceState(null, '', location.pathname + location.search);
      if (!confirm('¿Usar en este aparato los vídeos y la música de este enlace?\n\nAcéptalo solo si el enlace es tuyo.')) return; await this.usa(d);
    },
    async usa(d) { try { alert(`Listo. Hay ${Medios.texto(await this.conecta(d))}, y ya se pueden usar aquí.`); location.reload(); } catch (e) { alert('No se ha podido conectar: ' + e.message); } },
    // Copias de versiones anteriores, en el navegador: el juego ya no las lee.
    async viejas() {
      let hay = 0; for (const n of (await indexedDB.databases?.().catch(() => []) || []).map(x => x.name).filter(x => VIEJAS.includes(x) && x !== 'vuzz-carpetas')) hay += await new Promise(ok => { const r = indexedDB.open(n); r.onerror = () => ok(0); r.onsuccess = () => { const b = r.result, s = b.objectStoreNames[0]; if (!s) { b.close(); return ok(0); } const c = b.transaction(s).objectStore(s).count(); c.onsuccess = () => { b.close(); ok(c.result); }; c.onerror = () => { b.close(); ok(0); }; }; });
      return hay;
    },
    borraViejas: () => Promise.all(VIEJAS.map(n => new Promise(ok => { const r = indexedDB.deleteDatabase(n); r.onsuccess = r.onerror = r.onblocked = () => ok(); })))
  };
})();
addEventListener('load', () => Nube.deEnlace()); addEventListener('hashchange', () => Nube.deEnlace());
