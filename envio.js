/* Vídeos y canciones en los móviles de los jugadores: el que lleva la partida les dice qué va a tocar y cada uno lo baja de Cloudflare (nube.js).
   Si no llega a tiempo, ese móvil enseña la animación y el juego no espera. */
const Envio = (() => {
  const sones = new Map(), esSon = id => id.startsWith('s:'), tengo = () => [...VideosPi.recibidos(), ...sones.keys()], pausa = ms => new Promise(r => setTimeout(r, ms));      // la clave de las canciones empieza por «s:»
  let va = false, pedido = null, bajando = false, alTener = () => {};
  // pedido: { k: dirección del almacén, l: [[clave, nombre del archivo]] }, por orden: lo que antes toca, antes se baja.
  async function baja(o) {
    if (!va) return; pedido = o; if (tengo().length) alTener(tengo()); if (bajando) return; bajando = true; const mal = {};
    try {
      for (let x; x = pedido?.l.find(([id]) => !tengo().includes(id) && (mal[id] || 0) < 3);) {
        const [id, nombre] = x;
        try { const b = await Nube.baja(nombre, pedido.k); if (!pedido) return; if (esSon(id)) { sones.set(id, b); while (sones.size > 12) sones.delete(sones.keys().next().value); } else VideosPi.recibe(id, await VideosPi.monta(b, nombre)); alTener(tengo()); }
        catch (e) { mal[id] = (mal[id] || 0) + 1; alTener(tengo(), String(e?.message || e).slice(0, 90)); await pausa(3000); }
      }
    } finally { bajando = false; }
  }
  return { baja, set alTener(f) { alTener = f; }, get va() { return va; }, entra() { va = true; }, sale() { va = false; pedido = null; }, son: id => sones.get(id) };
})();
