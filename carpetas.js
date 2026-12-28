/* Carpetas de música y vídeos que se usan sin copiarlas: se guarda el permiso a la carpeta y los archivos se leen de ella en el momento.
   Lo tienen Chrome y Edge en ordenador y Android. En los demás vale el selector antiguo (sueltos), que dura hasta cerrar el juego.
   De cada carpeta se sacan vídeos y canciones a la vez, sea cual sea el botón con que se abra, y al abrirla solo se miran los nombres:
   abrir los archivos uno a uno es lentísimo en Android, así que cada uno se abre cuando hace falta (ver Ficha). */
const Carpetas = (() => {
  let bd = null; const vale = 'showDirectoryPicker' in window, tengo = {}, falta = {}, mirando = {}, leidas = [], probadas = [];      // por tipo: carpetas abiertas {d, l} y las que hay que volver a abrir
  const TIPOS = ['videos', 'musica'], SIRVE = { get videos() { return VideosPi.ARCHIVO; }, get musica() { return Canciones.SIRVE; } }, SIN = 'vuzz_sin_';
  const abrir = () => bd ||= new Promise((ok, no) => { const r = indexedDB.open('vuzz-carpetas', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; no(r.error); }; });
  const orden = async (modo, fn) => { const t = (await abrir()).transaction('c', modo), r = fn(t.objectStore('c')); return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  class Ficha {      // un archivo del que de momento solo se sabe el nombre
    constructor(h) { this.name = h.name; this.h = h; }
    abre() { return this.p ||= (async () => { let e; for (const t of [0, 150, 600]) { if (t) await pausa(t); try { return await this.h.getFile(); } catch (x) { e = x; } } this.p = null; throw e; })(); }
  }
  // Todo lo de una carpeta, de una vez: no se entra en las subcarpetas con la lista a medias, que en Android puede cortarse.
  async function contenido(d, veces = [0, 200, 700]) {
    let e; for (const t of veces) { if (t) await pausa(t); try { const l = []; for await (const [n, h] of d.entries()) l.push([n, h]); return l; } catch (x) { e = x; } } throw e;
  }
  async function archivos(dir, veces) {
    const l = [], mal = [], dirs = [];
    const entra = async (d, hondo, ruta) => {
      const hay = await contenido(d, hondo ? undefined : veces);
      for (const [n, h] of hay) {
        if (n.startsWith('.')) continue;
        if (h.kind === 'file') { if (TIPOS.some(t => SIRVE[t].test(n))) l.push(new Ficha(h)); continue; }
        if (hondo > 5) continue; dirs.push(n);
        let bien = await entra(h, hondo + 1, ruta + n + '/').then(x => x > 0 || null, () => false);      // null: parece vacía
        if (!bien) bien = await d.getDirectoryHandle(n).then(o => entra(o, hondo + 1, ruta + n + '/')).then(() => true, () => bien);      // otra forma de abrirla
        if (bien === false) mal.push(ruta + n);
      }
      return hay.length;
    };
    await entra(dir, 0, '');
    return Object.assign(l, { dirs, mal: [...new Set(mal)] });
  }
  const misma = async (a, b) => a === b || !!await a.isSameEntry?.(b).catch(() => false), esta = async (l, d) => { for (const x of l) if (await misma(x.d, d)) return x; };
  // Cada carpeta se lee una vez aunque sirva para las dos cosas.
  async function lee(d, veces) { const x = await esta(leidas, d); if (x) return x.l; const l = await archivos(d, veces); leidas.push({ d, l }); return l; }
  // Recién elegida: hay móviles que la dan sin permiso y hay que pedirlo.
  async function leeElegida(d) {
    const x = await esta(leidas, d); if (x) leidas.splice(leidas.indexOf(x), 1);
    try { return await lee(d); } catch (e) { if (await d.requestPermission?.({ mode: 'read' }).catch(() => '') !== 'granted') throw Object.assign(e, { carpeta: d.name }); return lee(d); }
  }
  const guarda = t => orden('readwrite', s => s.put([...(tengo[t] || []).map(x => x.d), ...(falta[t] || [])].filter(d => d.kind), t)).catch(() => {});
  const lleva = (x, t) => x.l.some(f => SIRVE[t].test(f.name)), sin = t => { try { return !!localStorage.getItem(SIN + t); } catch { return false; } };
  // Las que valen para un tipo: las suyas y las abiertas para el otro que también lo lleven, salvo que se hayan quitado.
  function valen(t) { const l = [...(tengo[t] || [])]; if (!sin(t)) for (const o of TIPOS) for (const x of tengo[o] || []) if (lleva(x, t) && !l.some(y => y.l === x.l)) l.push(x); return l; }
  function suma(t) {
    const l = [], ya = new Set(), son = valen(t); l.subs = 0; l.mal = []; l.carpetas = son.length;
    for (const x of son) { l.subs += x.l.dirs.length; l.mal.push(...x.l.mal); for (const f of x.l) if (SIRVE[t].test(f.name) && !ya.has(f.name)) { ya.add(f.name); l.push(f); } }
    l.mal = l.mal.filter(m => !son.some(x => x.d.name === m.split('/').pop()));      // las que ya se han elegido aparte
    return l;
  }
  async function mete(t, d, l) {
    try { localStorage.removeItem(SIN + t); } catch {}
    const quedan = async (lista, de) => { const r = []; for (const x of lista || []) if (!await misma(de(x), d)) r.push(x); return r; };
    tengo[t] = [...await quedan(tengo[t], x => x.d), { d, l }];
    for (const o of TIPOS) { const x = await esta(tengo[o] || [], d); if (x) x.l = l; }      // la misma abierta para lo otro: una sola lista
    for (const o of TIPOS) if (falta[o]) {      // ya no hace falta abrir las que están dentro de esta
      const r = []; for (const x of falta[o]) if (!(await misma(x, d) || await d.resolve?.(x).catch(() => null) || (l.dirs.includes(x.name) || !d.kind && x.name === d.name) && lleva({ l }, o))) r.push(x); falta[o] = r;
    }
    if (d.kind) for (const o of TIPOS) if (tengo[o] || falta[o]) await guarda(o);
  }
  const elige = async (t, desde) => { try { return await showDirectoryPicker({ id: 'vuzz-' + t, mode: 'read', ...(desde ? { startIn: desde } : {}) }); } catch (e) { if (e?.name === 'AbortError') return null; throw e; } };
  const nombres = l => l.map(d => d.name).join('», «');
  return {
    vale, suma, falta: t => !mirando[t] && !!falta[t]?.length, tengo: t => !!valen(t).length,
    nombre: t => nombres([...valen(t).map(x => x.d), ...(falta[t] || [])]), abiertas: t => nombres(valen(t).map(x => x.d)), cerradas: t => nombres(falta[t] || []),
    // Abre el selector y suma la carpeta a las que hubiera. Devuelve los archivos de todas, o null si se cancela.
    async elegir(t) {
      const d = await elige(t); if (!d) return null; await mirando[t];
      const l = await leeElegida(d); if (lleva({ l }, t) || l.mal.length) { await mete(t, d, l); return suma(t); } return Object.assign(suma(t), { vacia: d.name });
    },
    // Las carpetas de la última vez. No se fía del permiso que diga el navegador: prueba a leerlas.
    // Con «pedir» (hace falta un toque) pide permiso y, si no basta, abre el selector en esa carpeta.
    async recupera(t, pedir) {
      if (!vale) return suma(t);
      if (pedir) return this.reabre(t, pedir);
      try { return await (mirando[t] = this.reabre(t)); } finally { delete mirando[t]; }      // mientras se mira no se dice que falte
    },
    async reabre(t, pedir) {
      if (!tengo[t] && !falta[t]) falta[t] = [await orden('readonly', s => s.get(t)).catch(() => null)].flat().filter(Boolean);
      for (const d of [...(falta[t] || [])]) {
        if (!falta[t].includes(d)) continue;      // ha entrado con otra
        let l = await lee(d, [0]).catch(() => null);
        if (!l && pedir && !probadas.includes(d)) { probadas.push(d); if (await d.requestPermission?.({ mode: 'read' }).catch(() => '') === 'granted') l = await lee(d, [0, 200]).catch(() => null); }      // una vez: si no ha valido, otro toque va directo al selector
        if (l) { await mete(t, d, l); continue; }
        if (!pedir) continue;
        const n = await elige(t, d).catch(() => elige(t)); if (!n) break;
        const m = await leeElegida(n); if (!lleva({ l: m }, t)) return Object.assign(suma(t), { vacia: n.name });
        await mete(t, n, m); if (n.name === d.name) { falta[t] = falta[t].filter(x => x !== d); await guarda(t); } break;      // el selector necesita un toque por carpeta
      }
      return suma(t);
    },
    // Archivos del selector antiguo: cuentan como una carpeta más hasta que se cierre el juego.
    async sueltos(t, lista) {
      const l = [...lista].filter(f => TIPOS.some(o => SIRVE[o].test(f.name))), partes = l.map(f => (f.webkitRelativePath || '').split('/').slice(0, -1)), d = { name: partes[0]?.[0] || 'tu carpeta' };
      Object.assign(l, { dirs: [...new Set(partes.flatMap(p => p.slice(1)))], mal: [] }); if (!lleva({ l }, t)) return Object.assign(suma(t), { vacia: d.name });
      await mete(t, d, l); return suma(t);
    },
    async olvida(t) { delete tengo[t]; delete falta[t]; try { localStorage.setItem(SIN + t, 1); } catch {} await orden('readwrite', s => s.delete(t)).catch(() => {}); }
  };
})();
const abreArchivo = f => f.abre ? f.abre() : Promise.resolve(f);
const conTope = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new DOMException('Tarda demasiado', 'TimeoutError')), ms))]);      // hay móviles que se quedan colgados con un archivo
// Lectura entera, de uno en uno: en Android, pedir varios archivos a la vez atasca el móvil y no llega ninguno. Lo urgente se cuela.
const leeEntero = (() => {
  const cola = []; let va = false;
  const sigue = async () => { if (va) return; va = true; for (let x; x = cola.shift();) try { x.ok(await conTope(abreArchivo(x.f).then(async f => [f, await f.arrayBuffer()]), 60000)); } catch (e) { x.no(e); } va = false; };
  return (f, urge) => new Promise((ok, no) => { cola[urge ? 'unshift' : 'push']({ f, ok, no }); sigue(); });
})();
// Abre varios a la vez, sin prisa. «sigue» corta si ha llegado otra lista. Devuelve cuántos no se han podido abrir.
async function abreVarios(l, cuantos, sigue, hecho) { let i = 0, mal = 0; await Promise.all(Array.from({ length: cuantos }, async () => { while (i < l.length && sigue()) { const x = l[i++]; try { await hecho(x, await conTope(abreArchivo(x.ficha), 20000)); } catch { mal++; } } })); return mal; }
