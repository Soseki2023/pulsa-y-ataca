/* Conexión entre la tele y los móviles a través de un servidor MQTT público.
   La primera letra del código de sala indica qué servidor se usa. */
const Red = (() => {
  const SERVIDORES = {
    A: 'wss://broker.emqx.io:8084/mqtt',
    B: 'wss://broker.hivemq.com:8884/mqtt',
    C: 'wss://test.mosquitto.org:8081/mqtt'
  };
  const params = new URLSearchParams(location.search);
  const propio = params.get('broker');           // para usar o probar otro servidor
  const url = letra => propio || SERVIDORES[letra];
  const base = codigo => `pulsa-y-ataca/v1/${codigo}/`;
  const azar = (n, abc = 'BCDFGHJKLMNPQRSTVWXYZ') =>
    Array.from(crypto.getRandomValues(new Uint32Array(n)), v => abc[v % abc.length]).join('');

  function abrir(letra, opciones = {}) {
    return mqtt.connect(url(letra), {
      clientId: 'pya_' + azar(12), keepalive: 20, reconnectPeriod: 1500,
      connectTimeout: 7000, clean: true, ...opciones
    });
  }
  // La tele prueba los servidores en orden y se queda con el primero que responde.
  async function primeroLibre(preferida) {
    const letras = Object.keys(SERVIDORES);
    if (preferida) letras.sort((a, b) => (b === preferida) - (a === preferida));
    for (const letra of letras) {
      const c = abrir(letra);
      const ok = await new Promise(r => {
        const t = setTimeout(() => r(false), 7000);
        c.once('connect', () => { clearTimeout(t); r(true); });
      });
      if (ok) return { letra, cliente: c };
      c.end(true);
    }
    return null;
  }
  return { SERVIDORES, abrir, primeroLibre, base, azar, propio };
})();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function pantallaEncendida() {
  const pedir = async () => { try { await navigator.wakeLock?.request('screen'); } catch {} };
  await pedir();
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && pedir());
}
