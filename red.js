/* Conexión entre la tele y los móviles.
   La tele escucha a la vez por varios servidores MQTT públicos y por PeerJS (conexión
   directa entre navegadores). Cada móvil prueba todas las vías y se queda con la primera
   por la que le contesta la tele. Si esa vía se cae, vuelve a probarlas todas. */
const Red = (() => {
  const params = new URLSearchParams(location.search);
  const propio = params.get('broker'), peerPropio = params.get('peer');   // para usar o probar otros servidores
  const SERVIDORES = propio || peerPropio ? [propio].filter(Boolean) : [
    'wss://public:public@public.cloud.shiftr.io',      // puerto 443: pasa casi todos los cortafuegos
    'wss://iot.coreflux.cloud:443/mqtt',
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt'
  ];
  const usarPeer = !propio || !!peerPropio;
  const opcionesPeer = () => { if (!peerPropio) return {}; const [host, port] = peerPropio.split(':'); return { host, port: +port, path: '/', secure: false }; };
  const base = codigo => `pulsa-y-ataca/v2/${codigo}/`;
  const idPeer = codigo => 'pulsa-y-ataca-v2-' + codigo;
  const azar = (n, abc = 'BCDFGHJKLMNPQRSTVWXYZ') =>
    Array.from(crypto.getRandomValues(new Uint32Array(n)), v => abc[v % abc.length]).join('');
  const leer = (b, fn) => { let o; try { o = JSON.parse(b); } catch { return; } fn(o); };
  function abrir(url) {
    const [, usuario, clave] = url.match(/\/\/([^:@/]+):([^@/]+)@/) || [];
    return mqtt.connect(url.replace(/\/\/[^@/]+@/, '//'), { clientId: 'pya_' + azar(12), username: usuario, password: clave, keepalive: 20, reconnectPeriod: 5000, connectTimeout: 15000, clean: true });
  }

  /* --- lado de la tele --- */
  function sala(codigo, alRecibir, alCambiar) {
    const vias = new Set(), rutas = new Map();     // id del móvil -> función para contestarle
    const entra = (o, ruta) => { if (o && typeof o.id === 'string') { rutas.set(o.id, ruta); alRecibir(o); } };
    const estado = (via, ok) => { if (vias.has(via) !== ok) { ok ? vias.add(via) : vias.delete(via); alCambiar(); } };
    SERVIDORES.forEach(url => {
      const c = abrir(url), b = base(codigo);
      c.on('connect', () => c.subscribe(b + 'j', { qos: 1 }, err => { if (!err) estado(url, true); }));
      c.on('close', () => estado(url, false)); c.on('error', () => {});
      c.on('message', (_, m) => leer(m, o => entra(o, r => c.publish(b + 'p/' + o.id, r, { qos: 1 }))));
    });
    if (usarPeer) (function escuchar() {
      const p = new Peer(idPeer(codigo), opcionesPeer());
      p.on('open', () => estado('peer', true));
      p.on('connection', c => c.on('data', m => leer(m, o => entra(o, r => { if (c.open) c.send(r); }))));
      p.on('disconnected', () => { estado('peer', false); setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 3000); });
      p.on('error', e => { if (['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type) && !p.open) { p.destroy(); setTimeout(escuchar, 4000); } });
    })();
    return { enviar: (id, o) => rutas.get(id)?.(JSON.stringify(o)), get vias() { return vias.size; } };
  }

  /* --- lado del móvil --- */
  function entrar(codigo, id, saludo, alRecibir) {
    let vias = [], buena = null, visto = 0, inicio = 0, cerrado = false;
    const texto = o => JSON.stringify({ id, ...o });
    const cerrar = v => { try { v.cerrar(); } catch {} };
    function llega(v, o) {
      if (!vias.includes(v)) return;
      visto = Date.now();
      if (buena !== v) {
        if (buena) return;
        buena = v; vias.filter(x => x !== v).forEach(cerrar); vias = [v];
        v.enviar(texto(saludo()));                 // fija esta vía en la tele
      }
      if (o.f !== 'eco') alRecibir(o);
    }
    function probar() {
      vias.forEach(cerrar); vias = []; buena = null; inicio = Date.now();
      SERVIDORES.forEach(url => {
        const c = abrir(url), b = base(codigo), v = { enviar: t => c.connected && c.publish(b + 'j', t, { qos: 1 }), cerrar: () => c.end(true) };
        vias.push(v); c.on('error', () => {});
        c.on('connect', () => c.subscribe(b + 'p/' + id, { qos: 1 }, () => v.enviar(texto(saludo()))));
        c.on('message', (_, m) => leer(m, o => llega(v, o)));
      });
      if (usarPeer) {
        const p = new Peer(opcionesPeer()); let c;
        const v = { enviar: t => c?.open && c.send(t), cerrar: () => p.destroy() };
        vias.push(v); p.on('error', () => {});
        p.on('open', () => { if (c) return; c = p.connect(idPeer(codigo), { reliable: true }); c.on('open', () => v.enviar(texto(saludo()))); c.on('data', m => leer(m, o => llega(v, o))); });
      }
    }
    probar();
    const latido = setInterval(() => {
      if (cerrado) return;
      vias.forEach(v => v.enviar(texto(saludo())));
      if (Date.now() - Math.max(visto, inicio) > (buena ? 11000 : 30000)) probar();
    }, 3500);
    return {
      enviar: o => buena?.enviar(texto(o)),
      latir: () => vias.forEach(v => v.enviar(texto(saludo()))),
      cerrar: () => { cerrado = true; clearInterval(latido); vias.forEach(cerrar); vias = []; },
      get silencio() { return Date.now() - Math.max(visto, inicio); }, get dentro() { return !!buena; }
    };
  }
  return { sala, entrar, opcionesPeer, azar, propio, peerPropio };
})();
/* --- siempre la última versión, sin cambiar de enlace --- */
const VERSION = 100;                       // al publicar cambios: subir aquí, en version.json y en los ?v= de las páginas
async function ponerseAlDia() {
  try {
    const { v } = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json();
    if (!(v > VERSION) || sessionStorage.getItem('pya_recarga') === String(v)) return;
    sessionStorage.setItem('pya_recarga', v);
    await fetch(location.href, { cache: 'reload' }); location.reload();
  } catch {}
}
// Reserva un nombre en este navegador: así dos pestañas no son el mismo jugador ni la misma sala.
async function ocupar(nombre) {
  if (!navigator.locks) return true;
  for (let i = 0; i < 5; i++) {
    if (await new Promise(r => navigator.locks.request('pya_' + nombre, { ifAvailable: true }, l => { r(!!l); return l ? new Promise(() => {}) : undefined; }))) return true;
    await new Promise(r => setTimeout(r, 200));      // al recargar, la página anterior tarda un instante en soltarlo
  }
  return false;
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function pantallaEncendida() {
  const pedir = async () => { try { await navigator.wakeLock?.request('screen'); } catch {} };
  await pedir();
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && pedir());
}
