/* Clips de las preguntas: «yt:CÓDIGO:segundo» inserta un vídeo con el reproductor de YouTube; «gif:nombre» es una animación propia con los monstruitos. */
const ESCENA_CLIP = (() => {
  // x: centro en %, y: altura del suelo en %, h: alto en %; a: animación; e: estilo suelto
  const B = (n, x, y, h, a = '', e = '', c = '') => `<div class="cx" style="left:${x}%;bottom:${y}%;height:${h}%;${a && 'animation:' + a + ';'}${e}">${bicho(n, c)}</div>`;
  const O = (t, x, y, h, a = '', e = '') => `<div class="cx ob" style="left:${x}%;bottom:${y}%;font-size:${h}cqh;${a && 'animation:' + a + ';'}${e}">${t}</div>`;
  const R = (x, y, w, h, col, e = '') => `<div class="rx" style="left:${x}%;bottom:${y}%;width:${w}%;height:${h}%;background:${col};${e}"></div>`;
  const S = R(0, 0, 100, 20, '#0C0718'), F = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const E = {
    hielo: S + F(3, i => B(33 + i * 49, 22 + i * 28, 16, 50, `cHiela 2.8s ${i * .9}s infinite`)) + F(3, i => O('🪣', 22 + i * 28, 64, 17, `cCubo 2.8s ${i * .9}s infinite`) + O('🧊', 22 + i * 28, 62, 9, `cCae 2.8s ${i * .9}s infinite`) + O('💦', 25 + i * 28, 60, 12, `cCae 2.8s ${i * .9 + .06}s infinite`)),
    dab: S + B(77, 30, 14, 60, '', '--bi:120deg;--bd:-35deg') + B(9, 68, 14, 60, 'cDab 1.4s infinite', '--bi:-20deg;--bd:0deg', 'dabea'),
    planking: S + R(18, 18, 64, 5, '#8A5A2B') + B(201, 50, 16, 54, '', 'transform:translate(-50%,34%) rotate(90deg)', 'quieto') + O('📸', 90, 24, 20, 'cBota 1.2s infinite alternate'),
    maniqui: S + `<div class="pan">${B(12, 14, 16, 48, '', '--bi:120deg;--bd:-40deg', 'quieto')}${B(59, 38, 16, 52, '', 'transform:translate(-50%) rotate(-24deg);--bd:-120deg', 'quieto')}${O('🍾', 52, 52, 12)}${B(103, 66, 16, 48, '', '--bi:70deg;--bd:-70deg', 'quieto')}${B(166, 88, 16, 54, '', 'transform:translate(-50%) rotate(16deg)', 'quieto triste')}</div>`,
    botella: S + B(42, 28, 16, 56, '', '--bd:-60deg') + O('🍾', 64, 19, 24, 'cBotella 2.4s infinite'),
    twerk: S + F(3, i => B(24 + i * 57, 24 + i * 26, 15, 54, `cTwerk .28s ${i * .05}s infinite alternate`, 'transform-origin:50% 100%')) + O('🍑', 50, 72, 18, 'cBota .28s infinite alternate'),
    moonwalk: S + `<div class="pan" style="animation:cLuna 5s linear infinite">${B(4, 50, 16, 58, 'cPosa .5s infinite alternate', '--bi:-35deg;--bd:-20deg')}${O('🎩', 50, 66, 18, 'cPosa .5s infinite alternate')}${O('✨', 40, 12, 11)}</div>`,
    conga: S + `<div class="pan" style="animation:cConga 6s linear infinite">${F(5, i => B(20 + i * 67, 12 + i * 17, 16, 46, `cSaltito .4s ${i * .1}s infinite alternate`, '--bd:-10deg;--bi:20deg', 'feliz2'))}</div>` + O('🎉', 12, 70, 16) + O('🎊', 88, 70, 16),
    limbo: S + R(28, 18, 2, 62, '#FFC914') + R(70, 18, 2, 62, '#FFC914') + R(26, 50, 48, 3, '#E4312B') + B(81, 50, 15, 50, 'cLimbo 3.2s infinite', 'transform-origin:50% 100%'),
    cobra: S + B(21, 34, 16, 56, 'cBesa 2.6s infinite') + B(88, 62, 16, 56, 'cEsquiva 2.6s infinite', 'transform-origin:50% 100%', 'triste') + O('💋', 48, 58, 13, 'cCorazon 2.6s infinite'),
    tigre: S + R(4, 18, 24, 46, '#7A4A1E', 'border-radius:6px') + R(56, 16, 40, 16, '#5B8CFF', 'border-radius:8px') + R(88, 16, 8, 32, '#7A4A1E') + B(120, 80, 30, 40, 'cEspera .5s infinite alternate') + B(36, 16, 18, 36, 'cTigre 2.8s infinite'),
    humo: S + B(17, 24, 16, 50) + B(98, 78, 16, 50) + B(68, 51, 16, 52, 'cEsfuma 3s infinite') + O('💨', 51, 24, 34, 'cHumo 3s infinite') + O('🪩', 50, 78, 17),
    sinpa: S + B(2, 14, 26, 50, 'cBota .3s infinite alternate', '--bi:60deg;--bd:-60deg', 'triste') + R(3, 14, 25, 18, '#8A5A2B') + O('🍝', 11, 31, 14) + O('🧾', 25, 48, 14, 'cBota .5s infinite alternate') + B(43, 40, 16, 48, 'cHuye 2.6s infinite') + B(140, 40, 16, 48, 'cHuye 2.6s .18s infinite'),
    platano: S + O('🍌', 54, 14, 15) + B(28, 50, 16, 52, 'cResbala 2.6s infinite', 'transform-origin:50% 60%') + O('💫', 70, 62, 16, 'cSale 2.6s infinite'),
    tarta: S + B(150, 66, 16, 56, 'cGolpe 2.4s infinite', '', 'triste') + B(33, 20, 16, 54, '', '--bd:-30deg') + O('🥧', 24, 46, 24, 'cTarta 2.4s infinite'),
    pedo: R(16, 4, 68, 92, '#59627A', 'border-radius:8px') + R(19, 8, 62, 82, '#98A3BD') + R(49.6, 8, .8, 82, '#59627A') + B(8, 34, 10, 48, '', '', 'triste') + B(51, 50, 10, 54, 'cDisimula 3s infinite') + B(110, 66, 10, 48, '', '', 'triste') + O('💨', 57, 12, 18, 'cPedo 3s infinite', 'filter:hue-rotate(80deg) sepia(1) saturate(4)') + O('🤢', 34, 62, 12, 'cSale 3s .3s infinite') + O('🤢', 66, 62, 12, 'cSale 3s .5s infinite'),
    selfi: S + B(74, 34, 16, 56, 'cPosa 2s infinite alternate', '--bd:-50deg', 'feliz2') + R(48, 58, 34, 2, '#C9D2E3', 'transform:rotate(-24deg);transform-origin:0 50%') + O('📱', 81, 72, 19) + O('✨', 80, 56, 14, 'cSale 2s infinite'),
    gato: S + R(18, 18, 64, 5, '#8A5A2B') + `<div class="cx" style="left:38%;bottom:22%;height:54%"><svg viewBox="-50 -90 100 92"><g fill="#4A4F66" stroke="#17130F" stroke-width="5" stroke-linejoin="round"><path d="M34-6Q58-30 44-58" fill="none" stroke-width="12"/><path d="M34-6Q58-30 44-58" fill="none" stroke="#4A4F66" stroke-width="4"/><path d="M-28 0Q-32-44 0-46Q32-44 30 0Z"/><path d="M-26-42L-30-86L-10-70H10L30-86L26-42Q0-24-26-42Z"/></g><circle cx="-10" cy="-56" r="6" fill="#FFC914"/><circle cx="12" cy="-56" r="6" fill="#FFC914"/><path d="M-4-46Q0-42 6-46" stroke="#17130F" stroke-width="3" fill="none"/><path class="zarpa" d="M22-16L50-16" stroke="#17130F" stroke-width="16" stroke-linecap="round"/><path class="zarpa" d="M22-16L50-16" stroke="#4A4F66" stroke-width="8" stroke-linecap="round"/></svg></div>` + O('🥛', 68, 22, 20, 'cVaso 2.8s infinite'),
    cucharita: R(6, 8, 88, 26, '#5B8CFF', 'border-radius:12px') + R(6, 30, 22, 14, '#FFF8E1', 'border-radius:12px') + B(65, 40, 0, 50, '', 'transform:translate(-50%,-34%) rotate(-90deg)') + B(96, 58, 0, 50, '', 'transform:translate(-50%,-34%) rotate(-90deg)') + O('💤', 26, 62, 16, 'cBota 1.4s infinite alternate') + O('🌙', 84, 72, 18),
    velas: S + B(21, 24, 16, 52, 'cAbraza 1.2s infinite alternate') + B(3, 42, 16, 52, 'cAbraza2 1.2s infinite alternate') + O('❤️', 33, 70, 14, 'cBota .7s infinite alternate') + B(118, 78, 16, 48, '', '--bi:60deg', 'triste') + O('🕯️', 66, 34, 24),
    resaca: S + B(158, 46, 16, 58, 'cMareo 2.4s infinite alternate', 'transform-origin:50% 100%', 'triste') + O('💊', 74, 18, 14) + O('🥤', 84, 18, 17) + O('💫', 46, 74, 17, 'cBota .8s infinite alternate') + O('🍺', 14, 17, 14, '', 'transform:translate(-50%) rotate(90deg)') + O('🍾', 25, 17, 14, '', 'transform:translate(-50%) rotate(80deg)'),
    floss: S + F(2, i => B(41 + i * 82, 32 + i * 36, 15, 58, `cFloss .56s ${i * .1}s infinite alternate ease-in-out`, '', 'flosea')),
    robot: S + B(172, 50, 15, 62, 'cRobot 2.4s steps(1) infinite', '', 'robotea') + O('🔧', 80, 20, 14) + O('📻', 18, 20, 18),
    sillas: S + F(2, i => O('🪑', 38 + i * 24, 16, 28)) + `<div class="pan">${F(3, i => B(16 + i * 71, 50, 18, 42, `cRonda 3s ${-i}s linear infinite`))}</div>` + O('🎵', 50, 76, 15, 'cBota .4s infinite alternate'),
    barbacoa: S + O('🔥', 66, 24, 20, 'cBota .3s infinite alternate') + R(54, 34, 26, 5, '#17130F') + R(57, 10, 1.6, 26, '#17130F') + R(75, 10, 1.6, 26, '#17130F') + O('🥩', 62, 38, 12, 'cVuelta 2s infinite') + O('🌭', 74, 38, 11) + B(18, 36, 14, 60, 'cPosa 1.6s infinite alternate', '--bd:-30deg', 'feliz2') + O('🧢', 36, 66, 17, 'cPosa 1.6s infinite alternate') + O('💨', 78, 58, 14, 'cHumo 2s infinite'),
    ola: `<div class="pan">${F(3, f => F(8, i => B(i * 37 + f * 90, 6 + i * 12.5, 4 + f * 22, 30, `cOla 2.4s ${i * .16}s infinite`, `z-index:${3 - f};--bi:80deg;--bd:-80deg`))).split('</div>').join('</div>')}</div>`,
    harlem: S + F(4, i => B(30 + i * 53, 14 + i * 24, 16, 50, `${i === 1 ? 'cSacude .3s infinite alternate' : `cLoco 6s ${-i * .1}s infinite`}`, 'transform-origin:50% 100%')) + O('🪖', 38, 60, 16, 'cSacude .3s infinite alternate') + O('🦄', 14, 62, 15, 'cSale6 6s steps(1) infinite') + O('🎭', 62, 62, 15, 'cSale6 6s steps(1) infinite')
  };
  return E;
})();
function clipHTML(c) {
  const [t, id, s] = (c || '').split(':');
  if (t === 'yt' && /^[\w-]{11}$/.test(id)) return `<div class="clip video"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&start=${+s || 0}" data-yt="${id}" title="Vídeo de la pregunta" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  return t === 'gif' && ESCENA_CLIP[id] ? `<div class="clip gif" role="img" aria-label="Animación de la pregunta">${ESCENA_CLIP[id]}</div>` : '';
}

/* Si YouTube no deja ver un vídeo (sin conexión, retirado o bloqueado), en su lugar sale el título, para que la pregunta se pueda contestar igual. */
const TITULOS_YT = { 'j9V78UbdzWI': 'Coffin Dance, los del ataúd', 'PfYnvDL0Qcw': 'We Are Number One', 'a1Y73sPHKxw': 'El bicho dramático', 'gy1B3agGNxw': 'Epic Sax Guy, el del saxofón', 'ZZ5LpwO-An4': 'He-Man cantando', 'LDU_Txk06tM': 'Crab Rave, los cangrejos', 'mLyOj_QD4a4': 'Leeroy Jenkins', 'jNQXAC9IVRw': 'Me at the zoo, el primer vídeo de YouTube', 'dQw4w9WgXcQ': 'Never Gonna Give You Up, de Rick Astley', 'J---aiyznGQ': 'Keyboard Cat, el gato del teclado', 'jofNR_WkoCE': 'The Fox, de Ylvis', 'Ct6BUPvE2sM': 'Pen Pineapple Apple Pen, de Pikotaro', 'dTAAsCNK7RA': 'Here It Goes Again, de OK Go', 'M7FIvfx5J10': 'The Epic Split, de Van Damme', 'owGykVbfgUE': 'El anuncio de Old Spice', 'IJNR2EpS0jw': 'Dumb Ways to Die', '0Bmhjf0rKe8': 'Surprised Kitty, el gatito sorprendido', 'FzG4uDgje3M': 'Dame tu cosita', 'V0PisGe66mY': 'Aserejé, de Las Ketchup', 'zWaymcVmJ-A': 'Macarena, de Los del Río', 'XqZsoesa55w': 'Baby Shark', 'kJQP7kiw5Fk': 'Despacito, de Luis Fonsi', 'ZyhrYis509A': 'Barbie Girl, de Aqua', 'dMH0bHeiRNg': 'Evolution of Dance', 'EwTZ2xpQwpA': 'Chocolate Rain', 'OQSNhk5ICTI': 'Double Rainbow, el arcoíris doble', 'qybUFnY7Y8w': 'This Too Shall Pass, de OK Go', 'y6120QOlsfU': 'Sandstorm, de Darude', 'djV11Xbc914': 'Take On Me, de a-ha', '9bZkp7q19f0': 'Gangnam Style, de PSY' };
const estadoYT = new Map();
const SIN_VIDEO = 'pya_sinvideo', QUITADOS = 'pya_videosquitados', listaDe = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, videosMalos = () => [...listaDe(SIN_VIDEO), ...listaDe(QUITADOS)];      // los que fallaron en videos.html y los quitados a mano allí
function fallaClip(f) { const c = f.closest('.clip'); if (!c) return; estadoYT.set(f.dataset.yt, 'no'); c.classList.add('sinvideo'); c.innerHTML = `<div class="cartel"><span>📺</span><b>${TITULOS_YT[f.dataset.yt] || 'Vídeo no disponible'}</b></div>`; }
addEventListener('message', ev => {
  if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(ev.origin)) return; const f = [...document.querySelectorAll('iframe[data-yt]')].find(x => x.contentWindow === ev.source); if (!f) return;
  let d; try { d = JSON.parse(ev.data); } catch { return; } f.dataset.oye = 1;
  if (d.info?.playerState != null) f.dataset.est = d.info.playerState;
  if (d.event === 'onError') fallaClip(f); else if (d.info?.playerState === 1 || d.info?.currentTime > 0) { f.dataset.va = 1; estadoYT.set(f.dataset.yt, 'sí'); }
});
setInterval(() => document.querySelectorAll('iframe[data-yt]').forEach(f => {
  f.dataset.vez = +(f.dataset.vez || 0) + 1; if (f.dataset.va) return;
  if (!f.dataset.oye) f.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube-nocookie.com');
  if (+f.dataset.vez > 14 && !['3', '5'].includes(f.dataset.est) || +f.dataset.vez > 30) fallaClip(f);      // siete segundos sin arrancar; si está cargando, quince
}), 500);

/* Sonido. Los navegadores solo dejan arrancar un vídeo solo si va callado, así que empieza en silencio y se le abre el sonido
   cuando el presentador acaba de leer. Cada página dice si en ese aparato debe sonar: 1 sí, 0 todavía no, null nunca. */
let permisoClip = () => null;
const ordenYT = (f, func, args = []) => f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args, id: 1, channel: 'widget' }), 'https://www.youtube-nocookie.com');
setInterval(() => document.querySelectorAll('iframe[data-yt]').forEach(f => {
  if (!f.dataset.va || f.dataset.callado) return; const p = permisoClip(), suena = f.dataset.suena;
  if (p === 1 && !suena) { ordenYT(f, 'unMute'); ordenYT(f, 'setVolume', [100]); f.dataset.suena = Date.now(); }
  else if (p !== 1 && suena) { ordenYT(f, 'mute'); delete f.dataset.suena; }
  // Algún móvil para el vídeo si se le abre el sonido sin tocarlo: entonces sigue callado y se avisa de que hay que tocar.
  else if (suena && f.dataset.est === '2' && Date.now() - suena < 3000) { ordenYT(f, 'mute'); ordenYT(f, 'playVideo'); f.dataset.callado = 1; delete f.dataset.suena; f.closest('.clip').classList.add('tocame'); }
}), 250);
