/* Vídeos de quien monta la fiesta. Están en su almacén de Cloudflare (nube.js), no en el repositorio: un archivo con el código entre
   corchetes, como «Nombre [j9V78UbdzWI].mkv», sustituye a la animación. */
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
  ['vQo_-ZquM7c', /Yihaaa, coño/], ['pga2Z5x1lw4', /permiso de obra|curra más en la carretilla/], ['XggxeuFDaDU', /esto acaba en el fisio|postura del puente/], ['TKg8GSsPSMg', /Se va siempre de lado/], ['qVT8-Jgb8lo', /Croac, coño/], ['xYIUFEQeh3g', /Ocho patas y ni puta/], ['hbj3HECw5k8', /no hay ninguna prisa, hostia/], ['lIhElsR9W3A', /Si se te cae encima, te mata/], ['xJ87DJl_jbc', /te quedes boca arriba, estás|tarda más con la tortuga/], ['As9HuMBXexk', /A caballo y con mala hostia/], ['EFNNPZsO7-Q', /molesta a todo el edificio/], ['KCTVkTu71Eg', /Hierro contra hierro/], ['KcEwvQi1u4s', /mejor nadador, gilipollas/], ['O9xpiyDBlTs', /sin red es una puta temeridad|Antes de intentar el trapecio/], ['v3up8-FqfDs', /Lo jodido es bajar/], ['JQLYHt-DM0Q', /el otro llama al seguro/], ['GLYKKBlDE68', /muerde el muy hijo de puta/], ['qDvFdj-pFMc', /mucha pluma y poco vuelo/], ['2RfLw0ExfqQ', /habla de posturas, so guarro/],
  ['jGLJuL49zYE', /Kamasutra para principiantes/], ['rSxzCwnw0Rs', /No hace falta correa, hostia/], ['OOXB7348RPk', /se duermen a la mitad, joder|muere haciendo la cucharita/], ['Z9UGVpz89H4', /muy jodida para las rodillas/], ['2PamB6tohbU', /Ni piedra ni papel, hostias/], ['HPMOdoLKrcg', /Cuidado con la lámpara del techo/], ['lWOySU_hAz0', /hasta que te da un tirón, coño/], ['BEG-ly9tQGk', /luego vienen los líos, hostia/], ['dUHPxsP8dzw', /no se le ven los pies/], ['U25mELF4YuI', /en casa de tu abuela, joder/], ['eyPewjsQjMo', /te puedes quemar el culo/], ['NLInrjUtFGI', /Don Quijote se cagaría/], ['cZT-_VbKBuc', /te jode las vacaciones/], ['7fL1VGIg5sk', /que te quedas encajado, joder/], ['Lbg-tQ6FJgQ', /Brilla más que tu futuro/], ['aENX_8DtWmk', /No es el del cuarto de baño/], ['Fo31_3UzTTY', /le faltaba uno, coño/]
];
// Para decir en los ajustes cuáles faltan.
const OTROS = { 'KCTVkTu71Eg': ['CHuQy0mqW5I', 'Pb1SpUh_yKg'], 'v3up8-FqfDs': ['BwRdXHqCWBk'] };      // vídeos que valen en lugar de otro que YouTube no deja bajar sin cuenta
const NOMBRE_VIDEO = { 'j9V78UbdzWI': 'Coffin Dance, los del ataúd', 'PfYnvDL0Qcw': 'We Are Number One', 'y8Kyi0WNg40': 'El bicho dramático', 'pHXDMe6QV-U': 'Epic Sax Guy, el del saxofón', 'ZZ5LpwO-An4': 'He-Man cantando', 'LDU_Txk06tM': 'Crab Rave, los cangrejos', 'mLyOj_QD4a4': 'Leeroy Jenkins', 'jNQXAC9IVRw': 'Me at the zoo', 'dQw4w9WgXcQ': 'Never Gonna Give You Up', 'J---aiyznGQ': 'Keyboard Cat', 'jofNR_WkoCE': 'The Fox, de Ylvis', 'Ct6BUPvE2sM': 'Pen Pineapple Apple Pen', 'dTAAsCNK7RA': 'Here It Goes Again, de OK Go', 'M7FIvfx5J10': 'The Epic Split, de Van Damme', 'owGykVbfgUE': 'El anuncio de Old Spice', 'IJNR2EpS0jw': 'Dumb Ways to Die', '0Bmhjf0rKe8': 'Surprised Kitty', 'FzG4uDgje3M': 'Dame tu cosita', 'arZZw8NyPq8': 'Aserejé, de Las Ketchup', 'zWaymcVmJ-A': 'Macarena, de Los del Río', 'XqZsoesa55w': 'Baby Shark', 'kJQP7kiw5Fk': 'Despacito, de Luis Fonsi', 'ZyhrYis509A': 'Barbie Girl, de Aqua', 'dMH0bHeiRNg': 'Evolution of Dance', 'EwTZ2xpQwpA': 'Chocolate Rain', 'OQSNhk5ICTI': 'Double Rainbow', 'qybUFnY7Y8w': 'This Too Shall Pass, de OK Go', 'y6120QOlsfU': 'Sandstorm, de Darude', 'djV11Xbc914': 'Take On Me, de a-ha', '9bZkp7q19f0': 'Gangnam Style, de PSY', 'wfeCIvOxXBo': 'Baila el Chiki Chiki', '5mKKc2F0GbQ': 'Opá', 'M8xfzsjB2jI': 'El Fary y el hombre blandengue', 'hRdVg_JATII': 'Amo a Laura, de Los Happiness', '0VIStKrCBHQ': 'Hola, soy Edu, feliz Navidad', 'UKSEBn6N0RQ': 'El Risitas y las paelleras', '93hq0YU3Gqk': 'El panda que estornuda', 'k85mRPqvMbE': 'Crazy Frog, la rana loca', 'YnopHCL1Jk8': 'Dragostea Din Tei, de O-Zone', 'oavMtUWDBTM': 'El señor Trololó', '3GRSbr0EYYU': 'Fenton', 'KQ6zr6kCPj8': 'Party Rock Anthem, de LMFAO', 'mDFBTdToRmw': 'Skibidi, de Little Big', 'wCDIYvFmgW8': 'Weapon of Choice, de Fatboy Slim', 'INscMGmhmX4': 'Grumpy Cat, la gata cabreada', 'sOnqjkJTMaA': 'Thriller, de Michael Jackson', 'astISOttCQ0': 'Gummibär, el osito verde', '8vJiSSAMNWw': 'Harlem Shake', 'ZXsQAXx_ao0': 'Just Do It, de Shia LaBeouf', '2yJgwwDcgV8': 'Nyan Cat', 'vQo_-ZquM7c': 'La vaquera: Hailey Kinsel en el rodeo', 'pga2Z5x1lw4': 'La carretilla: carrera de carretillas', 'XggxeuFDaDU': 'El puente: el de Tacoma bailando', 'TKg8GSsPSMg': 'El cangrejo: recopilación de cangrejos bailones', 'qVT8-Jgb8lo': 'La rana: la que grita como una sirena', 'xYIUFEQeh3g': 'La araña: bailando YMCA', 'hbj3HECw5k8': 'El caracol: Mundial de carreras de caracoles', 'lIhElsR9W3A': 'El elefante: persiguiendo pájaros', 'xJ87DJl_jbc': 'La tortuga: una ayuda a otra a darse la vuelta', 'As9HuMBXexk': 'La amazona: arquera a caballo', 'EFNNPZsO7-Q': 'El acordeón: Extreme Accordion Skills', 'KCTVkTu71Eg': 'El yunque: lanzado a 30 metros', 'KcEwvQi1u4s': 'El delfín: saltos a cámara lenta', 'O9xpiyDBlTs': 'El trapecio: Ringling', 'v3up8-FqfDs': 'La hamaca: una mujer se cae de ella', 'JQLYHt-DM0Q': 'La catapulta: lanzando un coche y un piano', 'GLYKKBlDE68': 'El cisne: persiguiendo a un bañista', 'qDvFdj-pFMc': 'El pavo real: abriendo la cola', '2RfLw0ExfqQ': 'Valeria Ros y las posturas del Kamasutra en la mesa', 'jGLJuL49zYE': 'El misionero: un mormón bailando breakdance en la calle', 'rSxzCwnw0Rs': 'El perrito: se pasea solo, llevando su correa', 'OOXB7348RPk': 'La cucharita: la señora que toca las cucharas', 'Z9UGVpz89H4': 'El loto: la flor abriéndose a cámara rápida', '2PamB6tohbU': 'La tijera: final de piedra, papel o tijera', 'HPMOdoLKrcg': 'El helicóptero: acrobacias boca abajo', 'lWOySU_hAz0': 'La mariposa: millones de monarcas volando', 'BEG-ly9tQGk': 'El arco: Lars Andersen, el arquero imposible', 'dUHPxsP8dzw': 'La sirena: las sirenas de Weeki Wachee', 'U25mELF4YuI': 'La mecedora: el perro que se sube para entrar en casa', 'eyPewjsQjMo': 'El candelabro: baile con velas encendidas en la cabeza', 'NLInrjUtFGI': 'El molino: gira tan rápido que revienta', 'cZT-_VbKBuc': 'La medusa: una del tamaño de una persona', '7fL1VGIg5sk': 'El columpio: atascada en uno de bebé', 'Lbg-tQ6FJgQ': 'La estrella: una de mar paseando por la playa', 'aENX_8DtWmk': 'El trono: el váter más rápido del mundo', 'Fo31_3UzTTY': 'El tornillo: el tractor que anda a tornillo por la nieve' };
// De estos no vale el trozo de siempre (hacia el 12 %): lo bueno está entre estos segundos. Lo usa subir.html al recortar y el juego para empezar justo ahí.
const MOMENTOS = { 'pga2Z5x1lw4': [390, 422], 'hbj3HECw5k8': [144, 176], 'As9HuMBXexk': [104, 118], 'KCTVkTu71Eg': [87, 106], '2PamB6tohbU': [46, 78], 'HPMOdoLKrcg': [370, 402], 'lWOySU_hAz0': [54, 86], 'BEG-ly9tQGk': [44, 76], 'dUHPxsP8dzw': [87, 110], 'U25mELF4YuI': [17, 42], 'eyPewjsQjMo': [46, 78], 'NLInrjUtFGI': [38, 64], '7fL1VGIg5sk': [64, 96], 'aENX_8DtWmk': [62, 94], 'Fo31_3UzTTY': [64, 90] };
// Los de videosnuevos.js llevan el código junto a sus preguntas.
const PREGUNTAS_VIDEO = [];
{
  let id = ''; const de = {};
  for (const x of VIDEOS_NUEVOS.split('\n').map(l => l.trim()).filter(Boolean)) {
    const c = x.split('|');
    if (/^[\w-]{11}$/.test(c[0])) { id = c[0]; de[id] = new Set(); if (!c[1]) { const v = VIDEOS_PI.find(x => x[0] === id), r = v[1], s = de[id]; v[1] = { test: t => r.test(t) || s.has(t) }; continue; } NOMBRE_VIDEO[id] = c[1]; if (c[2]) { const [a, b] = c[2].split('-').map(Number); MOMENTOS[id] = [a, b || a + 32]; } const s = de[id]; VIDEOS_PI.push([id, { test: t => s.has(t) }]); }
    else { de[id].add(c[1]); PREGUNTAS_VIDEO.push({ cat: 'Vídeos', p: c[1], ok: c[2], mal: c.slice(3, 6), clip: 'video', tema: c[0] }); }
  }
}
const VideosPi = (() => {
  const ARCHIVO = /\.(mkv|mp4|webm|mov|m4v|avi|3gp)$/i, idDe = n => ARCHIVO.test(n) && (VIDEOS_PI.find(([id]) => n.includes(id))?.[0] || Object.keys(OTROS).find(id => OTROS[id].some(o => n.includes(o)))) || '';      // vale con que el código esté en el nombre
  const url = {}, malos = new Set(), CABEN = 18; let nube = {}, dir = '', mios = {}, orden = [], ini = {}, motivos = {}, leyendo = {};      // nube: código -> archivo del almacén; mios: los ya bajados, en memoria
  const quita = id => { delete mios[id]; if (url[id]) { URL.revokeObjectURL(url[id]); delete url[id]; } }, fuente = id => mios[id] ? url[id] ||= URL.createObjectURL(mios[id]) : '';
  return {
    ARCHIVO, idDe,
    deNube(l, d) { nube = {}; dir = d; for (const n of l) { const id = idDe(n); if (id) nube[id] ||= n; } for (const id in mios) if (!nube[id]) quita(id); motivos = {}; malos.clear(); },
    get cuantos() { return Object.keys(nube).length; }, tiene: id => !!nube[id], archivo: id => nube[id],
    cual(texto, ya) { const id = VIDEOS_PI.find(([, r]) => r.test(texto))?.[0]; return id && !malos.has(id) && (mios[id] || !ya && nube[id]) ? id : ''; },
    html(texto) {
      const id = VIDEOS_PI.find(([, r]) => r.test(texto))?.[0], f = id && !malos.has(id) && fuente(id); if (!f) return '';
      return `<div class="clip video" data-id="${id}"><video muted loop playsinline autoplay src="${f}"></video></div>`;
    },
    deQue: texto => VIDEOS_PI.find(([, r]) => r.test(texto))?.[0] || '',
    // Lo bajado, con su tipo y el segundo en que empieza.
    async monta(b, nombre) { const v = new Blob([b], { type: /\.(mp4|m4v|mov)$/i.test(nombre) ? 'video/mp4' : 'video/webm' }); const { b: listo, t } = await Recorta.prepara(v), m = MOMENTOS[idDe(nombre)]?.[0]; return { b: listo, t: m > t && m - t < 15 ? m : t }; },
    recibe(id, { b, t }) { quita(id); orden = [...orden.filter(x => x !== id), id]; while (orden.length > CABEN) quita(orden.shift()); mios[id] = b; malos.delete(id); this.empieza(id, t); },
    recibidos: () => Object.keys(mios), limpia() { Object.keys(mios).forEach(quita); orden = []; },
    // Baja los que falten, de uno en uno. Si no se puede, se vuelve a intentar pasado un rato.
    async asegura(l) {
      for (const id of l) if (!mios[id] && nube[id] && !motivos[id]) await (leyendo[id] ||= (async () => {
        const n = nube[id]; try { const x = await this.monta(await Nube.baja(n, dir), n); if (nube[id] === n) this.recibe(id, x); }
        catch (e) { this.falla(id, e?.message || 'no llega'); setTimeout(() => { if (!mios[id]) { delete motivos[id]; malos.delete(id); } }, 20000); } finally { delete leyendo[id]; }
      })());
    },
    listo: id => !!mios[id], falla(id, por) { malos.add(id); if (por) motivos[id] = por; }, olvidaFallo(id) { malos.delete(id); }, get fallos() { return motivos; },
    todos: () => mios, usa(o) { for (const k in url) if (o[k] !== mios[k] && document.querySelector('.clip.video')?.dataset.id !== k) { URL.revokeObjectURL(url[k]); delete url[k]; } mios = { ...o }; },
    // Lo pone de verdad en «caja» y dice por qué no se ve, o nada si va bien.
    async prueba(id, caja) {
      malos.delete(id); delete motivos[id]; await this.asegura([id]); if (motivos[id]) return motivos[id]; if (!fuente(id)) return 'no está';
      const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, autoplay: true, src: fuente(id) }); caja.replaceChildren(v);
      const por = await new Promise(ok => { v.onerror = () => ok(`este navegador no lo reproduce (${v.error?.code || ''} ${String(v.error?.message || '').slice(0, 80)})`); v.ontimeupdate = () => v.currentTime > .3 && ok(v.videoWidth ? '' : 'suena pero no trae imagen'); setTimeout(() => ok('no arranca'), 20000); v.play().catch(() => {}); });
      v.onerror = v.ontimeupdate = null; if (por) this.falla(id, por); return por;
    },
    empieza(id, t) { if (t != null) ini[id] = t; }, inicios: () => ini,
    // Los largos empiezan un poco avanzados. El sonido entra cuando el presentador acaba de leer.
    ritmo(callado, pausa) {
      const v = document.querySelector('.clip.video video'); if (!v) return;
      const t = ini[v.parentNode.dataset.id]; if (v.dataset.ya && t > 3 && v.currentTime < t - 3 && !v.seeking) v.currentTime = t;      // al volver a empezar
      if (!v.dataset.ya && v.readyState >= 1) { v.dataset.ya = 1; if (t != null) { if (Math.abs(v.currentTime - t) > 3) v.currentTime = t; } else if (v.duration > 90) v.currentTime = v.duration * .12; }
      const mudo = callado || !!v.dataset.mudo; if (v.muted !== mudo) v.muted = mudo;
      // Si el navegador no deja que suene (pasa en algunos iPhone), al menos se ve.
      if (pausa !== v.paused) pausa ? v.pause() : v.play().catch(e => { if (e?.name === 'NotAllowedError' && !v.muted) { v.dataset.mudo = 1; v.muted = true; v.play().catch(() => {}); } });
    }
  };
})();
