/* Vídeos propios de quien monta la fiesta, en su Raspberry Pi o en el ordenador que hace de tele. El juego no los lleva ni los sube a
   ninguna parte: un archivo con el código entre corchetes, como «Nombre [j9V78UbdzWI].mkv», sustituye a la animación. */
const VIDEOS_PI = [
  ['j9V78UbdzWI', /enterradores|meme del ataúd|llevan al hombro/], ['PfYnvDL0Qcw', /We Are Number One|LazyTown/], ['y8Kyi0WNg40', /Dramatic Chipmunk|bicho dramático/],
  ['pHXDMe6QV-U', /Epic Sax|Eurovisión el del saxofón/], ['ZZ5LpwO-An4', /He-Man/], ['LDU_Txk06tM', /Crab Rave/], ['mLyOj_QD4a4', /Leeroy/], ['jNQXAC9IVRw', /primer vídeo de YouTube/],
  ['dQw4w9WgXcQ', /Rick Astley|Never Gonna/], ['J---aiyznGQ', /Keyboard Cat|gato del teclado/], ['jofNR_WkoCE', /«The Fox»|Ylvis|qué dice el zorro/], ['Ct6BUPvE2sM', /Pikotaro|Pen Pineapple|boli y la piña/],
  ['qybUFnY7Y8w', /This Too Shall|máquina de OK Go/], ['dTAAsCNK7RA', /OK Go/], ['M7FIvfx5J10', /Van Damme/], ['owGykVbfgUE', /Old Spice/], ['IJNR2EpS0jw', /Dumb Ways/], ['0Bmhjf0rKe8', /Surprised Kitty/],
  ['FzG4uDgje3M', /Dame tu cosita/], ['arZZw8NyPq8', /Aserejé|Ketchup/], ['zWaymcVmJ-A', /Macarena/], ['XqZsoesa55w', /Baby Shark/], ['kJQP7kiw5Fk', /Despacito(?!,)/], ['ZyhrYis509A', /Barbie Girl/],
  ['dMH0bHeiRNg', /Evolution of Dance/], ['EwTZ2xpQwpA', /Chocolate Rain/], ['OQSNhk5ICTI', /Double Rainbow/], ['y6120QOlsfU', /Sandstorm|qué canción es esta/], ['djV11Xbc914', /Take On Me/], ['9bZkp7q19f0', /Gangnam/],
  ['wfeCIvOxXBo', /el Chikilicuatre/], ['5mKKc2F0GbQ', /El Koala, el del rock|construir El Koala|la turra El Koala/], ['M8xfzsjB2jI', /curraba el Fary|de verdad el Fary|hacía el Fary/],
  ['hRdVg_JATII', /amaba a Laura|amaban a Laura/], ['0VIStKrCBHQ', /soy Edu|hacía Edu/], ['UKSEBn6N0RQ', /paelleras|falsos al Risitas/], ['93hq0YU3Gqk', /madre panda/], ['k85mRPqvMbE', /Crazy Frog/],
  ['YnopHCL1Jk8', /O-Zone/], ['oavMtUWDBTM', /Trololó/], ['3GRSbr0EYYU', /Fenton/], ['KQ6zr6kCPj8', /LMFAO/], ['mDFBTdToRmw', /Little Big/], ['wCDIYvFmgW8', /Fatboy Slim/],
  ['INscMGmhmX4', /gata Grumpy/], ['sOnqjkJTMaA', /«Thriller»/], ['astISOttCQ0', /Gummibär/], ['8vJiSSAMNWw', /Harlem Shake/], ['ZXsQAXx_ao0', /«¡hazlo!»/], ['2yJgwwDcgV8', /Nyan Cat|«nyan»/],
  // Kamasutra
  ['vQo_-ZquM7c', /Yihaaa, coño/], ['pga2Z5x1lw4', /permiso de obra|curra más en la carretilla/], ['XggxeuFDaDU', /esto acaba en el fisio|postura del puente/], ['TKg8GSsPSMg', /Se va siempre de lado/], ['qVT8-Jgb8lo', /Croac, coño/], ['xYIUFEQeh3g', /Ocho patas y ni puta/], ['hbj3HECw5k8', /no hay ninguna prisa, hostia/], ['lIhElsR9W3A', /Si se te cae encima, te mata/], ['xJ87DJl_jbc', /te quedes boca arriba, estás|tarda más con la tortuga/], ['As9HuMBXexk', /A caballo y con mala hostia/], ['EFNNPZsO7-Q', /molesta a todo el edificio/], ['KCTVkTu71Eg', /Hierro contra hierro/], ['KcEwvQi1u4s', /mejor nadador, gilipollas/], ['O9xpiyDBlTs', /sin red es una puta temeridad|Antes de intentar el trapecio/], ['v3up8-FqfDs', /Lo jodido es bajar/], ['JQLYHt-DM0Q', /el otro llama al seguro/], ['GLYKKBlDE68', /muerde el muy hijo de puta/], ['qDvFdj-pFMc', /mucha pluma y poco vuelo/], ['2RfLw0ExfqQ', /habla de posturas, so guarro/]
];
// Para decir en los ajustes cuáles faltan.
const OTROS = { 'KCTVkTu71Eg': ['CHuQy0mqW5I', 'Pb1SpUh_yKg'], 'v3up8-FqfDs': ['BwRdXHqCWBk'] };      // vídeos que valen en lugar de otro que YouTube no deja bajar sin cuenta
const NOMBRE_VIDEO = { 'j9V78UbdzWI': 'Coffin Dance, los del ataúd', 'PfYnvDL0Qcw': 'We Are Number One', 'y8Kyi0WNg40': 'El bicho dramático', 'pHXDMe6QV-U': 'Epic Sax Guy, el del saxofón', 'ZZ5LpwO-An4': 'He-Man cantando', 'LDU_Txk06tM': 'Crab Rave, los cangrejos', 'mLyOj_QD4a4': 'Leeroy Jenkins', 'jNQXAC9IVRw': 'Me at the zoo', 'dQw4w9WgXcQ': 'Never Gonna Give You Up', 'J---aiyznGQ': 'Keyboard Cat', 'jofNR_WkoCE': 'The Fox, de Ylvis', 'Ct6BUPvE2sM': 'Pen Pineapple Apple Pen', 'dTAAsCNK7RA': 'Here It Goes Again, de OK Go', 'M7FIvfx5J10': 'The Epic Split, de Van Damme', 'owGykVbfgUE': 'El anuncio de Old Spice', 'IJNR2EpS0jw': 'Dumb Ways to Die', '0Bmhjf0rKe8': 'Surprised Kitty', 'FzG4uDgje3M': 'Dame tu cosita', 'arZZw8NyPq8': 'Aserejé, de Las Ketchup', 'zWaymcVmJ-A': 'Macarena, de Los del Río', 'XqZsoesa55w': 'Baby Shark', 'kJQP7kiw5Fk': 'Despacito, de Luis Fonsi', 'ZyhrYis509A': 'Barbie Girl, de Aqua', 'dMH0bHeiRNg': 'Evolution of Dance', 'EwTZ2xpQwpA': 'Chocolate Rain', 'OQSNhk5ICTI': 'Double Rainbow', 'qybUFnY7Y8w': 'This Too Shall Pass, de OK Go', 'y6120QOlsfU': 'Sandstorm, de Darude', 'djV11Xbc914': 'Take On Me, de a-ha', '9bZkp7q19f0': 'Gangnam Style, de PSY', 'wfeCIvOxXBo': 'Baila el Chiki Chiki', '5mKKc2F0GbQ': 'Opá', 'M8xfzsjB2jI': 'El Fary y el hombre blandengue', 'hRdVg_JATII': 'Amo a Laura, de Los Happiness', '0VIStKrCBHQ': 'Hola, soy Edu, feliz Navidad', 'UKSEBn6N0RQ': 'El Risitas y las paelleras', '93hq0YU3Gqk': 'El panda que estornuda', 'k85mRPqvMbE': 'Crazy Frog, la rana loca', 'YnopHCL1Jk8': 'Dragostea Din Tei, de O-Zone', 'oavMtUWDBTM': 'El señor Trololó', '3GRSbr0EYYU': 'Fenton', 'KQ6zr6kCPj8': 'Party Rock Anthem, de LMFAO', 'mDFBTdToRmw': 'Skibidi, de Little Big', 'wCDIYvFmgW8': 'Weapon of Choice, de Fatboy Slim', 'INscMGmhmX4': 'Grumpy Cat, la gata cabreada', 'sOnqjkJTMaA': 'Thriller, de Michael Jackson', 'astISOttCQ0': 'Gummibär, el osito verde', '8vJiSSAMNWw': 'Harlem Shake', 'ZXsQAXx_ao0': 'Just Do It, de Shia LaBeouf', '2yJgwwDcgV8': 'Nyan Cat', 'vQo_-ZquM7c': 'La vaquera: Hailey Kinsel en el rodeo', 'pga2Z5x1lw4': 'La carretilla: carrera de carretillas', 'XggxeuFDaDU': 'El puente: el de Tacoma bailando', 'TKg8GSsPSMg': 'El cangrejo: recopilación de cangrejos bailones', 'qVT8-Jgb8lo': 'La rana: la que grita como una sirena', 'xYIUFEQeh3g': 'La araña: bailando YMCA', 'hbj3HECw5k8': 'El caracol: Mundial de carreras de caracoles', 'lIhElsR9W3A': 'El elefante: persiguiendo pájaros', 'xJ87DJl_jbc': 'La tortuga: una ayuda a otra a darse la vuelta', 'As9HuMBXexk': 'La amazona: arquera a caballo', 'EFNNPZsO7-Q': 'El acordeón: Extreme Accordion Skills', 'KCTVkTu71Eg': 'El yunque: lanzado a 60 metros', 'KcEwvQi1u4s': 'El delfín: saltos a cámara lenta', 'O9xpiyDBlTs': 'El trapecio: Ringling', 'v3up8-FqfDs': 'La hamaca: recopilación de trompazos', 'JQLYHt-DM0Q': 'La catapulta: lanzando un coche y un piano', 'GLYKKBlDE68': 'El cisne: persiguiendo a un bañista', 'qDvFdj-pFMc': 'El pavo real: abriendo la cola', '2RfLw0ExfqQ': 'Valeria Ros y las posturas del Kamasutra en la mesa' };
const VideosPi = (() => {
  const URL_PI = 'http://127.0.0.1:8123', ARCHIVO = /\.(mkv|mp4|webm|mov|m4v|avi|3gp)$/i, idDe = n => ARCHIVO.test(n) && (VIDEOS_PI.find(([id]) => n.includes(id))?.[0] || Object.keys(OTROS).find(id => OTROS[id].some(o => n.includes(o)))) || '',      // vale con que el código esté en el nombre
     url = {}, malos = new Set();
  let hay = {}, mios = {}, suyos = {}, porAbrir = {}, bd = null, ini = {}, llegados = [], fichas = {}, motivos = {}, leyendo = {}, enMemoria = [], deDrive = {};      // hay: los de la Raspberry; mios: copiados en el navegador; suyos: leídos de una carpeta; porAbrir: los de la carpeta que aún no se han abierto
  const de = id => suyos[id] || mios[id], suelta = () => { for (const k in url) { URL.revokeObjectURL(url[k]); delete url[k]; } }, tipo = n => /\.(mp4|m4v|mov)$/i.test(n) ? 'video/mp4' : 'video/webm';
  // En un ordenador o un móvil se guardan en su navegador, como las canciones.
  const abrir = () => bd ||= new Promise((ok, no) => {
    const r = indexedDB.open('vuzz-videos', 1); r.onupgradeneeded = () => r.result.createObjectStore('videos');
    r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; no(r.error); };
  });
  const orden = async (modo, fn) => { const t = (await abrir()).transaction('videos', modo), r = fn(t.objectStore('videos')); return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
  const fuente = id => de(id) ? url[id] ||= URL.createObjectURL(de(id)) : hay[id] ? `${URL_PI}/video?f=${encodeURIComponent(hay[id])}` : '';
  return {
    get cuantos() { return VIDEOS_PI.filter(([id]) => de(id) || porAbrir[id] || hay[id]).length; },
    get faltan() { const l = VIDEOS_PI.filter(([id]) => !de(id) && !porAbrir[id] && !hay[id]).map(([id]) => `${NOMBRE_VIDEO[id]} [${id}]`); return l.length && l.length <= 5 ? ` ${l.length > 1 ? 'Faltan' : 'Falta'}: ${l.join('; ')}.` : ''; },
    async mira() { try { hay = await (await fetch(URL_PI + '/videos')).json(); } catch {} },
    async lee() { try { const [k, b] = [await orden('readonly', s => s.getAllKeys()), await orden('readonly', s => s.getAll())]; mios = Object.fromEntries(k.map((x, i) => [x, b[i]])); } catch { mios = {}; } },
    async anadir(archivos, avance) {
      const l = [...archivos].filter(f => idDe(f.name)), r = { bien: 0, mal: 0, lleno: false, total: l.length };
      navigator.storage?.persist?.().catch(() => {});
      for (const [i, x] of l.entries()) {
        avance(i + 1, l.length); const id = idDe(x.name);
        if (x.abre && mios[id]) { r.bien++; continue; }      // ya estaba: así se puede seguir si se cortó
        try { const [f, a] = await leeEntero(x, true).catch(() => leeEntero(x, true)), b = new Blob([a], { type: tipo(f.name) }); await orden('readwrite', s => s.put(b, id)); malos.delete(id); if (url[id]) { URL.revokeObjectURL(url[id]); delete url[id]; } r.bien++; }
        catch (e) { if (e?.name === 'QuotaExceededError') { r.lleno = true; break; } r.mal++; }
      }
      await this.lee(); return r;
    },
    ARCHIVO, idDe,
    // Los de una carpeta, sin copiarlos: se leen de ella al ponerlos.
    deCarpeta(l) { suyos = {}; porAbrir = {}; fichas = {}; motivos = {}; leyendo = {}; enMemoria = []; suelta(); malos.clear(); for (const f of l) { const id = idDe(f.name); if (id) fichas[id] = porAbrir[id] = f; } },
    // Los va abriendo de fondo. «listo» avisa de cada uno.
    prepara(listo) { const son = porAbrir; return abreVarios(barajar(Object.entries(son)).map(([id, ficha]) => ({ id, ficha })), 3, () => porAbrir === son, async (x, f) => { if (porAbrir !== son) return; delete son[x.id]; suyos[x.id] = f.slice(0, f.size, tipo(f.name)); listo?.(); }); },
    get repetidos() { return Object.keys(mios).filter(id => !fichas[id]?.drive && (suyos[id] || porAbrir[id])).length; },
    async quitaRepetidos() { const l = Object.keys(mios).filter(id => !fichas[id]?.drive && (suyos[id] || porAbrir[id])); await orden('readwrite', s => { l.forEach(id => s.delete(id)); }).catch(() => {}); await this.lee(); },
    todos: () => ({ ...mios, ...suyos }), copiados: () => mios, usa(o) { const puesto = document.querySelector('.clip.video')?.dataset.id; if (puesto && mios[puesto]) o = { ...o, [puesto]: mios[puesto] };      // el que se está viendo no se cambia
      for (const k in url) if (o[k] !== mios[k]) { URL.revokeObjectURL(url[k]); delete url[k]; } mios = o; suyos = {}; },
    async vaciar() { await orden('readwrite', s => s.clear()).catch(() => {}); mios = {}; suyos = {}; porAbrir = {}; fichas = {}; deDrive = {}; suelta(); },
    perezoso: false, cual(texto, ya) { const id = VIDEOS_PI.find(([, r]) => r.test(texto))?.[0]; return id && !malos.has(id) && (de(id) || hay[id] || !ya && this.perezoso && porAbrir[id]) ? id : ''; },
    html(texto) {
      const id = VIDEOS_PI.find(([, r]) => r.test(texto))?.[0], f = id && !malos.has(id) && fuente(id); if (!f) return '';
      return `<div class="clip video" data-id="${id}"><video muted loop playsinline autoplay src="${f}"></video></div>`;
    },
    // Drive va antes que una carpeta del móvil: leerla puede atascar el móvil entero, y entonces no se ve nada. Lo guardado en el navegador sí va primero.
    // Los de la carpeta de Drive que no estén ya aquí: se baja solo el trozo de cada uno cuando va a tocar.
    conDrive(vids, clave, faltan) {      // faltan: solo los que no haya aquí de ninguna forma
      deDrive = {}; for (const [id, f] of Object.entries(vids || {})) if (VIDEOS_PI.some(([x]) => x === id)) {
        deDrive[id] = { name: f.nombre, drive: true, abre: async () => { const x = await Drive.trozo(f, clave); this.empieza(id, x.ini); return new File([x.blob], f.nombre); } };
        if (faltan ? !this.tiene(id) || fichas[id]?.drive && !suyos[id] : !mios[id] && !hay[id] && !(suyos[id] && fichas[id]?.drive)) { if (suyos[id]) { delete suyos[id]; if (url[id]) { URL.revokeObjectURL(url[id]); delete url[id]; } } fichas[id] = porAbrir[id] = deDrive[id]; }
      }
    },
    // Si el que hay aquí no arranca, se deja y se coge el de Drive. Dice si había otro que probar.
    aDrive(id) {
      if (!deDrive[id] || fichas[id]?.drive && suyos[id]) return false; delete mios[id]; delete suyos[id]; delete motivos[id]; delete leyendo[id]; malos.delete(id); if (url[id]) { URL.revokeObjectURL(url[id]); delete url[id]; }
      fichas[id] = porAbrir[id] = deDrive[id]; return true;
    },
    olvidaFallo(id) { malos.delete(id); }, deQue: texto => VIDEOS_PI.find(([, r]) => r.test(texto))?.[0] || '',
    esDrive: id => !!fichas[id]?.drive,
    tiene: id => !!(de(id) || porAbrir[id] || hay[id]), copiado: id => !!mios[id] && !suyos[id] && !porAbrir[id],
    async quitar(id) { await orden('readwrite', s => s.delete(id)).catch(() => {}); if (url[id]) { URL.revokeObjectURL(url[id]); delete url[id]; } await this.lee(); },
    falla(id, por) { malos.add(id); if (por) motivos[id] = por; },
    get fallos() { return motivos; },
    // En el móvil no se abre la carpeta entera: solo los que van a tocar, enteros y de uno en uno. Se quedan en memoria los últimos.
    async asegura(l, urge) {
      for (const id of l) if (!this.listo(id) && porAbrir[id] && !motivos[id]) await (leyendo[id] ||= (async () => {
        const f0 = fichas[id];
        try {
          const [f, b] = await leeEntero(f0, urge); if (fichas[id] !== f0) return;
          delete porAbrir[id]; suyos[id] = new Blob([b], { type: tipo(f.name) }); malos.delete(id); if (url[id]) { URL.revokeObjectURL(url[id]); delete url[id]; }
          enMemoria.push(id); while (enMemoria.length > 18) { const x = enMemoria.shift(); if (fichas[x]) { porAbrir[x] = fichas[x]; delete suyos[x]; if (url[x]) { URL.revokeObjectURL(url[x]); delete url[x]; } } }
        } catch (e) { if (fichas[id] === f0 && !f0.drive && deDrive[id]) { fichas[id] = porAbrir[id] = deDrive[id]; delete leyendo[id]; return this.asegura([id], urge); } if (fichas[id] === f0) this.falla(id, `no se deja leer (${f0.drive ? e?.message : e?.name || 'error'})`); } finally { delete leyendo[id]; }
      })());
    },
    listo: id => !!(de(id) || hay[id]), get listos() { return VIDEOS_PI.filter(([id]) => de(id) || hay[id]).length; },
    // Lo pone de verdad en «caja» y dice por qué no se ve, o nada si va bien.
    async prueba(id, caja) {
      malos.delete(id); delete motivos[id]; await this.asegura([id], true); if (motivos[id]) return motivos[id]; if (!fuente(id)) return 'no está';
      const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, autoplay: true, src: fuente(id) }); caja.replaceChildren(v);
      const por = await new Promise(ok => { v.onerror = () => ok(`este navegador no lo reproduce (${v.error?.code || ''} ${String(v.error?.message || '').slice(0, 80)})`); v.ontimeupdate = () => v.currentTime > .3 && ok(v.videoWidth ? '' : 'suena pero no trae imagen'); setTimeout(() => ok('no arranca'), 20000); v.play().catch(() => {}); });
      v.onerror = v.ontimeupdate = null; if (por) this.falla(id, por); return por;
    },
    // Trozos que manda el móvil que lleva la partida (envio.js): se quedan los últimos, sin guardarlos.
    recibe(id, b, t) { for (llegados.push(id); llegados.length > 20;) { const x = llegados.shift(); delete mios[x]; if (url[x]) { URL.revokeObjectURL(url[x]); delete url[x]; } } mios[id] = b; malos.delete(id); this.empieza(id, t); },
    recibidos: () => [...llegados], empieza(id, t) { if (t != null) ini[id] = t; }, async archivo(id) { return de(id) || (hay[id] ? new Blob([await (await fetch(`${URL_PI}/video?f=${encodeURIComponent(hay[id])}`)).arrayBuffer()], { type: tipo(hay[id]) }) : null); }, inicios: () => ini, limpia() { mios = {}; suyos = {}; porAbrir = {}; suelta(); llegados = []; },
    // Los largos empiezan un poco avanzados. El sonido entra cuando el presentador acaba de leer.
    ritmo(callado, pausa) {
      const v = document.querySelector('.clip.video video'); if (!v) return;
      if (!v.dataset.ya && v.readyState >= 1) { v.dataset.ya = 1; const t = ini[v.parentNode.dataset.id]; if (t != null) { if (Math.abs(v.currentTime - t) > 3) v.currentTime = t; } else if (v.duration > 90) v.currentTime = v.duration * .12; }
      const mudo = callado || !!v.dataset.mudo; if (v.muted !== mudo) v.muted = mudo;
      // Si el navegador no deja que suene (pasa en algunos iPhone), al menos se ve.
      if (pausa !== v.paused) pausa ? v.pause() : v.play().catch(e => { if (e?.name === 'NotAllowedError' && !v.muted) { v.dataset.mudo = 1; v.muted = true; v.play().catch(() => {}); } });
    }
  };
})();
