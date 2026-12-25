/* Simón: cuatro colores que suenan. Los usan la tele y los móviles. En el modo canalla suenan cuatro gemidos cómicos, hechos con voz/gemidos.py. */
const SIMON = { colores: ['#E4312B', '#1F6FEB', '#16A34A', '#F4B400'], nombres: ['Rojo', 'Azul', 'Verde', 'Amarillo'] };
const Simon = (() => {
  const gemidos = []; let suena1 = null, pedidos = false;
  const nota = f => o => { o.tono(f, 0, .5, .4, 'triangle'); o.tono(f * 2, 0, .3, .12); o.tono(f * 1.005, 0, .45, .16, 'square', undefined, 1800); };
  const NOTAS = [262, 330, 392, 523].map(nota);
  // si los archivos no han llegado, una aproximación
  const GUARRO = [[118, 95], [290, 340], [150, 255], [320, 540]].map(([a, b], i) => o => { for (const t of i === 1 ? [0, .24, .48] : [0]) { const d = i === 1 ? .18 : .7; o.tono(a, t, d, .4, 'sawtooth', b, 900); o.tono(a * 2, t, d, .16, 'sawtooth', b * 2, 1300); o.soplo(t, d, 900, .1); } });
  return {
    async carga() { if (pedidos || typeof ac === 'undefined' || !ac) return; pedidos = true; await Promise.all([0, 1, 2, 3].map(async i => { try { gemidos[i] = await ac.decodeAudioData(await (await fetch(`sonidos/gemido${i}.mp3`)).arrayBuffer()); } catch { pedidos = false; } })); },
    suena(i, guarro) {
      if (typeof ac === 'undefined' || !ac) return;
      if (suena1) { const { s, g } = suena1, t = ac.currentTime; g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + .06); try { s.stop(t + .07); } catch {} suena1 = null; }      // en las series rápidas no se pisan
      if (guarro && gemidos[i]) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = gemidos[i]; g.gain.value = 1; s.connect(g); g.connect(ac.destination); s.start(); suena1 = { s, g }; return; }
      RUIDOS.escena((guarro ? GUARRO : NOTAS)[i], 0, 1.6);
    },
    // Qué color toca en el milisegundo t de la muestra, o -1
    luz(t, n) { const k = Math.floor((t - n.sal) / n.ritmo); return k >= 0 && k < n.sec.length && (t - n.sal) % n.ritmo < n.ritmo * .68 ? n.sec[k] : -1; },
    html: boton => `<div class="simon">${SIMON.colores.map((c, i) => `<${boton ? 'button' : 'div'} class="sim" data-s="${i}" style="--c:${c}" aria-label="${SIMON.nombres[i]}"></${boton ? 'button' : 'div'}>`).join('')}</div>`,
    enciende(i) { document.querySelectorAll('.simon .sim').forEach((e, j) => e.classList.toggle('luz', i === j)); }
  };
})();
