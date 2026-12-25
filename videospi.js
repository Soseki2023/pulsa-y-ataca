/* Vídeos propios de quien monta la fiesta, en su Raspberry Pi o en el ordenador que hace de tele. El juego no los lleva ni los sube a
   ninguna parte: un archivo con el código entre corchetes, como «Nombre [j9V78UbdzWI].mkv», sustituye a la animación. */
const VIDEOS_PI = [
  ['j9V78UbdzWI', /enterradores|meme del ataúd|llevan al hombro/], ['PfYnvDL0Qcw', /We Are Number One|LazyTown/], ['y8Kyi0WNg40', /Dramatic Chipmunk|bicho dramático/],
  ['pHXDMe6QV-U', /Epic Sax|Eurovisión el del saxofón/], ['ZZ5LpwO-An4', /He-Man/], ['LDU_Txk06tM', /Crab Rave/], ['mLyOj_QD4a4', /Leeroy/], ['jNQXAC9IVRw', /primer vídeo de YouTube/],
  ['dQw4w9WgXcQ', /Rick Astley|Never Gonna/], ['J---aiyznGQ', /Keyboard Cat|gato del teclado/], ['jofNR_WkoCE', /«The Fox»|Ylvis|qué dice el zorro/], ['Ct6BUPvE2sM', /Pikotaro|Pen Pineapple|boli y la piña/],
  ['qybUFnY7Y8w', /This Too Shall|máquina de OK Go/], ['dTAAsCNK7RA', /OK Go/], ['M7FIvfx5J10', /Van Damme/], ['owGykVbfgUE', /Old Spice/], ['IJNR2EpS0jw', /Dumb Ways/], ['0Bmhjf0rKe8', /Surprised Kitty/],
  ['FzG4uDgje3M', /Dame tu cosita/], ['V0PisGe66mY', /Aserejé|Ketchup/], ['zWaymcVmJ-A', /Macarena/], ['XqZsoesa55w', /Baby Shark/], ['kJQP7kiw5Fk', /Despacito/], ['ZyhrYis509A', /Barbie Girl/],
  ['dMH0bHeiRNg', /Evolution of Dance/], ['EwTZ2xpQwpA', /Chocolate Rain/], ['OQSNhk5ICTI', /Double Rainbow/], ['y6120QOlsfU', /Sandstorm|qué canción es esta/], ['djV11Xbc914', /Take On Me/], ['9bZkp7q19f0', /Gangnam/],
  ['wfeCIvOxXBo', /el Chikilicuatre/], ['5mKKc2F0GbQ', /El Koala, el del rock|construir El Koala|la turra El Koala/], ['M8xfzsjB2jI', /curraba el Fary|de verdad el Fary|hacía el Fary/],
  ['hRdVg_JATII', /amaba a Laura|amaban a Laura/], ['0VIStKrCBHQ', /soy Edu|hacía Edu/], ['UKSEBn6N0RQ', /paelleras|falsos al Risitas/], ['93hq0YU3Gqk', /madre panda/], ['k85mRPqvMbE', /Crazy Frog/],
  ['YnopHCL1Jk8', /O-Zone/], ['oavMtUWDBTM', /Trololó/], ['3GRSbr0EYYU', /Fenton/], ['KQ6zr6kCPj8', /LMFAO/], ['mDFBTdToRmw', /Little Big/], ['wCDIYvFmgW8', /Fatboy Slim/],
  ['INscMGmhmX4', /gata Grumpy/], ['sOnqjkJTMaA', /«Thriller»/], ['astISOttCQ0', /Gummibär/], ['8vJiSSAMNWw', /Harlem Shake/], ['ZXsQAXx_ao0', /«¡hazlo!»/], ['2yJgwwDcgV8', /Nyan Cat|«nyan»/]
];
const VideosPi = (() => {
  const URL_PI = 'http://127.0.0.1:8123', ARCHIVO = /\[([\w-]{11})\]\.(mkv|mp4|webm|mov|m4v)$/i, url = {}, malos = new Set();
  let hay = {}, mios = {}, bd = null;
  // En un ordenador se guardan en su navegador, como las canciones.
  const abrir = () => bd ||= new Promise((ok, no) => {
    const r = indexedDB.open('vuzz-videos', 1); r.onupgradeneeded = () => r.result.createObjectStore('videos');
    r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; no(r.error); };
  });
  const orden = async (modo, fn) => { const t = (await abrir()).transaction('videos', modo), r = fn(t.objectStore('videos')); return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
  const fuente = id => mios[id] ? url[id] ||= URL.createObjectURL(mios[id]) : hay[id] ? `${URL_PI}/video?f=${encodeURIComponent(hay[id])}` : '';
  return {
    get cuantos() { return VIDEOS_PI.filter(([id]) => mios[id] || hay[id]).length; },
    async mira() { try { hay = await (await fetch(URL_PI + '/videos')).json(); } catch {} },
    async lee() { try { const [k, b] = [await orden('readonly', s => s.getAllKeys()), await orden('readonly', s => s.getAll())]; mios = Object.fromEntries(k.map((x, i) => [x, b[i]])); } catch { mios = {}; } },
    async anadir(archivos, avance) {
      const l = [...archivos].filter(f => VIDEOS_PI.some(([id]) => id === f.name.match(ARCHIVO)?.[1])), r = { bien: 0, lleno: false, total: l.length };
      navigator.storage?.persist?.().catch(() => {});
      for (const [i, f] of l.entries()) {
        avance(i + 1, l.length); const id = f.name.match(ARCHIVO)[1];
        try { const b = new Blob([await f.arrayBuffer()], { type: /\.(mp4|m4v|mov)$/i.test(f.name) ? 'video/mp4' : 'video/webm' }); await orden('readwrite', s => s.put(b, id)); malos.delete(id); if (url[id]) { URL.revokeObjectURL(url[id]); delete url[id]; } r.bien++; }
        catch (e) { if (e?.name === 'QuotaExceededError') { r.lleno = true; break; } }
      }
      await this.lee(); return r;
    },
    async vaciar() { await orden('readwrite', s => s.clear()).catch(() => {}); mios = {}; for (const k in url) { URL.revokeObjectURL(url[k]); delete url[k]; } },
    html(texto) {
      const id = VIDEOS_PI.find(([, r]) => r.test(texto))?.[0], f = id && !malos.has(id) && fuente(id); if (!f) return '';
      return `<div class="clip video" data-id="${id}"><video muted loop playsinline autoplay src="${f}"></video></div>`;
    },
    falla(id) { malos.add(id); },
    // Los largos empiezan un poco avanzados. El sonido entra cuando el presentador acaba de leer.
    ritmo(callado, pausa) {
      const v = document.querySelector('.clip.video video'); if (!v) return;
      if (!v.dataset.ya && v.readyState >= 1) { v.dataset.ya = 1; if (v.duration > 90) v.currentTime = v.duration * .12; }
      if (v.muted !== callado) v.muted = callado;
      if (pausa !== v.paused) pausa ? v.pause() : v.play().catch(() => {});
    }
  };
})();
