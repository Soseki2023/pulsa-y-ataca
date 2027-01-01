/* Chat para picarse durante la partida. Se carga en la tele (que reparte los mensajes) y en los móviles (que los escriben).
   Lo que se escribe en mitad de una pregunta o un dibujo se guarda y sale al acabar, para que nadie chive; los piques rápidos salen al momento. */
const PIQUES = {
  normal: ['¿Eso es todo?', 'Te veo nervioso', 'Ve fregando los platos', 'Ha sido suerte', 'Disfruta, que dura poco', '¿Te lo explico?', 'Mi abuela va más rápido', 'Te estoy esperando arriba', 'Uy, qué pena', 'Hoy no es tu día', 'Respira, que te da algo', '¿Quieres una pista?', 'Eso ha dolido', 'Gracias por los puntos'],
  peques: ['¡Te voy a pillar!', '¡Soy un rayo!', '¡Qué bien juegas!', '¡Casi, casi!', '¡Corre, tortuga!', '¡Chócala!', '¡Otra, otra!', '¡Jajaja!', '¡A que te gano!', '¡Ánimo!', '¡Vaya puntería!', '¡Somos los mejores!'],
  canalla: ['Chúpate esa, cabrón', 'Das puta pena', '¿Juegas con los pies, joder?', 'Ve sacando la pasta, que pagas tú', 'A llorar al váter', 'Qué suerte tienes, hijo de puta', 'Vas más perdido que un pedo en un jacuzzi', 'Hoy duermes en el sofá', 'Te la acabo de meter doblada', 'Bebe y calla, coño', 'Me descojono de ti', 'Ni borracho pierdo contra ti', 'Sigue así, que das asco', 'Te huele el culo a derrota']
};
const CARITAS = ['😂', '🔥', '💩', '🐔', '👏', '😴', '🤡', '💀', '👑', '🍻'], CARITAS_PEQUES = ['😂', '🔥', '🚀', '🐔', '👏', '😴', '🐢', '⭐', '👑', '🎉'];

/* --- quien lleva la partida --- */
const TAPA_CHAT = ['pregunta', 'pulsa', 'turno', 'dibujo', 'letra'];
const hayChat = () => cfg.rondas.chat !== false && jugadores().length > 1;
function repartirChat(x) {
  (J.chat ||= []).push(x); if (J.chat.length > 40) J.chat.shift();
  jugadores().forEach(p => p.on && ganchos.enviar(p.id, { f: 'chat', x, mio: x.de === p.nombre ? 1 : 0, ti: x.a === p.nombre ? 1 : 0 })); ganchos.chat?.(x);
}
function soltarChat() { const l = J.chatEspera || []; J.chatEspera = []; l.forEach(repartirChat); }
function recibirChat(p, m) {
  if (!hayChat()) return;
  const di = o => ganchos.enviar(p.id, { f: 'chat', ...o });
  if (m.abre) return di({ todo: (J.chat || []).slice(-30), gente: jugadores().filter(q => q !== p).map(q => q.nombre), piques: PIQUES[cfg.nivel] || PIQUES.normal, caritas: cfg.nivel === 'peques' ? CARITAS_PEQUES : CARITAS, yo: p.nombre });
  const a = jugadores().some(q => q !== p && q.nombre === m.a) ? m.a : '', lista = [...(PIQUES[cfg.nivel] || PIQUES.normal), ...CARITAS, ...CARITAS_PEQUES], rapido = Number.isInteger(m.r);
  const t = String(m.v || '').replace(/\s+/g, ' ').trim().slice(0, 90); if (!t) return;
  const ya = performance.now(); p.chatT = (p.chatT || []).filter(x => ya - x < 10000); if (p.chatT.length >= 5) return di({ no: 'Para un poco, que no da tiempo a leerte.' });
  if (cfg.nivel === 'peques' && enPalabras(t).some(x => PALABROTA.test(x))) return di({ no: 'Esa palabra aquí no.' });
  p.chatT.push(ya); const c = ent(p)?.color || p.color, x = { i: J.nChat = (J.nChat || 0) + 1, de: p.nombre, b: p.bicho, c, a, t };
  if (TAPA_CHAT.includes(J.fase) && !lista.includes(t)) { (J.chatEspera ||= []).push(x); return di({ no: 'Saldrá cuando acabe esta pregunta.', ok: 1 }); }
  repartirChat(x);
}
const soloCarita = t => /^\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*$/u.test(t);
const globoChat = (x, extra = '') => `<div class="globo ${soloCarita(x.t) ? 'carita' : ''} ${extra}" style="--c:${x.c || '#17130F'}">${x.b != null ? bicho(x.b, 'mini quieto') : ''}<p><b>${esc(x.de)}${x.a ? ` <i>a ${esc(x.a)}</i>` : ''}</b><span>${esc(x.t)}</span></p></div>`;
// Los avisos flotantes: en la tele, dos; en el móvil, uno (y solo si el chat está cerrado).
function flotaChat(x, max, extra) {
  let c = document.getElementById('globos'); if (!c) { c = document.createElement('div'); c.id = 'globos'; c.setAttribute('aria-live', 'polite'); document.body.append(c); }
  c.insertAdjacentHTML('beforeend', globoChat(x, extra)); const g = c.lastElementChild; while (c.children.length > max) c.firstElementChild.remove(); setTimeout(() => g.remove(), 4200 + x.t.length * 45);
}

/* --- el móvil de cada jugador --- */
const Chat = (() => {
  let caja = null, nuevos = 0, para = '', l = [], datos = { gente: [], piques: [], caritas: [] }, avisoT = 0;
  const q = s => caja.querySelector(s), abierto = () => !!caja && !caja.hidden;
  const LIBRE = /Res$|^(sala|tema|intro|marcador|solucion|fin|ataque|ruleta|giro|jurado|simonVe|patata|ronca)$/;
  const pone = () => { const b = document.getElementById('chatb'); if (b) b.outerHTML = boton(); };
  const boton = () => e?.chat ? `<button id="chatb" aria-label="Chat${nuevos ? `, ${nuevos} sin leer` : ''}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 4h16v12H11l-5 4v-4H4z"/><path d="M8 8.5h8M8 12h5" stroke-linecap="round"/></svg>${nuevos ? `<i>${nuevos > 9 ? '9+' : nuevos}</i>` : ''}</button>` : '';
  function monta() {
    caja = document.createElement('section'); caja.id = 'chat'; caja.hidden = true; caja.setAttribute('aria-label', 'Chat');
    caja.innerHTML = '<header><h2>Chat</h2><button type="button" id="chx" aria-label="Cerrar el chat">Cerrar</button></header><div id="chl" role="log"></div><div id="chp" class="tira"></div><div id="chq"><div class="tira"></div><div class="tira"></div></div><p id="chn" role="status" hidden></p><form id="chf"><input id="cht" maxlength="90" autocomplete="off" enterkeyhint="send" aria-label="Mensaje"><button class="btn">Enviar</button></form>';
    document.body.append(caja); q('#chx').onclick = cierra;
    q('#chf').onsubmit = ev => { ev.preventDefault(); const v = q('#cht').value.trim(); if (!v) return; manda({ t: 'chat', v, a: para }); q('#cht').value = ''; };
    q('#chp').onclick = ev => { const b = ev.target.closest('button'); if (b) { para = b.dataset.a; gente(); } };
    q('#chq').onclick = ev => { const b = ev.target.closest('button'); if (b) { manda({ t: 'chat', v: b.textContent, a: para }); vibra(20); } };
    const vv = window.visualViewport, sube = () => caja.style.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'); if (vv) { vv.addEventListener('resize', sube); vv.addEventListener('scroll', sube); }
  }
  const fila = x => globoChat(x, x.de === datos.yo ? 'mio' : x.a && x.a === datos.yo ? 'ti' : '');
  const gente = () => { if (!datos.gente.includes(para)) para = ''; q('#chp').innerHTML = `<span>Para</span>${['', ...datos.gente].map(g => `<button type="button" data-a="${esc(g)}" aria-pressed="${g === para}">${esc(g || 'Todos')}</button>`).join('')}`; q('#cht').placeholder = para ? `Pica a ${para}` : 'Escribe algo'; };
  const abajo = () => { const c = q('#chl'); c.scrollTop = c.scrollHeight; };
  function pinta() { q('#chl').innerHTML = l.length ? l.map(fila).join('') : '<p class="vacio">Nadie ha dicho nada todavía. Empieza tú.</p>'; gente(); const [f, c] = q('#chq').children; f.innerHTML = barajarLocal(datos.piques).map(x => `<button type="button">${esc(x)}</button>`).join(''); c.innerHTML = datos.caritas.map(x => `<button type="button" class="cara">${x}</button>`).join(''); abajo(); }
  const barajarLocal = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const nota = t => { const c = q('#chn'); c.textContent = t; c.hidden = !t; clearTimeout(avisoT); avisoT = setTimeout(() => { c.hidden = true; }, 3000); };
  function abre() { if (!caja) monta(); if (abierto()) return cierra(); nuevos = 0; caja.hidden = false; document.getElementById('globos')?.replaceChildren(); pinta(); pone(); manda({ t: 'chat', abre: 1 }); }
  function cierra() { if (!abierto()) return; if (caja.contains(document.activeElement)) document.activeElement.blur(); caja.hidden = true; }
  return {
    boton, abre, cierra,
    // Al llegar una pantalla en la que hay que hacer algo, el chat se aparta; lo que se estaba escribiendo se queda.
    pantalla(n, nueva) { if (!n.chat) { cierra(); return; } if (nueva && abierto() && (!LIBRE.test(n.f) || n.mio)) cierra(); },
    llega(n) {
      if (n.no) { if (abierto()) nota(n.no); return; }
      if (n.todo) { datos = n; l = n.todo; if (abierto()) pinta(); return; }
      const x = n.x; if (!x || l.some(y => y.i === x.i && y.t === x.t && y.de === x.de)) return; l.push(x); if (l.length > 40) l.shift();
      if (abierto()) { const c = q('#chl'), pegado = c.scrollHeight - c.scrollTop - c.clientHeight < 80; c.querySelector('.vacio')?.remove(); c.insertAdjacentHTML('beforeend', fila(x)); if (pegado || n.mio) abajo(); return; }
      if (n.mio) return; nuevos++; pone(); flotaChat(x, 1, n.ti ? 'ti' : ''); if (n.ti) vibra([40, 50, 40]);
    }
  };
})();
