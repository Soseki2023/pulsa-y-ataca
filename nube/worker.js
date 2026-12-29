/* Vuzz: el almacén de vídeos y canciones en Cloudflare (R2). Se pega en un Worker con estas dos cosas en sus ajustes:
     - Enlace (binding) de tipo R2 con el nombre CUBO, al almacén «vuzz».
     - Secreto con el nombre CLAVE: la contraseña para subir archivos. Para jugar no hace falta. */
const SITIO = 'https://soseki2023.github.io', TOPE = 9.5e9;      // no deja pasar de los 10 GB gratuitos

export default {
  async fetch(req, env) {
    const u = new URL(req.url), cab = { 'Access-Control-Allow-Origin': SITIO, 'Access-Control-Expose-Headers': 'Content-Range', Vary: 'Origin' };
    const di = (error, status) => Response.json({ error }, { status, headers: cab });
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...cab, 'Access-Control-Allow-Methods': 'GET, PUT', 'Access-Control-Allow-Headers': 'Content-Type, X-Clave, Range', 'Access-Control-Max-Age': '86400' } });
    if (req.headers.get('Origin') !== SITIO) return di('Esto solo funciona desde el juego.', 403);
    if (!env.CUBO) return di('Al Worker le falta el enlace R2 con el nombre CUBO.', 500);
    const lista = async () => { const l = []; let cursor; do { const r = await env.CUBO.list({ cursor }); l.push(...r.objects.map(o => ({ nombre: o.key, tam: o.size }))); cursor = r.truncated ? r.cursor : null; } while (cursor); return l; };

    if (req.method === 'GET' && u.pathname === '/lista') return Response.json(await lista(), { headers: cab });
    let nombre = ''; try { nombre = decodeURIComponent(u.pathname.match(/^\/a\/(.+)$/)?.[1] || ''); } catch {}
    if (!nombre) return di('No existe.', 404);

    if (req.method === 'GET') {
      const trozo = /^bytes=(\d+)-(\d+)$/.exec(req.headers.get('Range') || ''), a = trozo ? +trozo[1] : 0;
      let o = null; try { o = await env.CUBO.get(nombre, trozo ? { range: { offset: a, length: +trozo[2] - a + 1 } } : {}); } catch { return di('Trozo no válido.', 416); }
      if (!o) return di('Ese archivo no está.', 404);
      const h = { ...cab, 'Content-Type': o.httpMetadata?.contentType || 'application/octet-stream', 'Cache-Control': 'private, max-age=3600' };
      if (trozo) h['Content-Range'] = `bytes ${a}-${Math.min(+trozo[2], o.size - 1)}/${o.size}`;
      return new Response(o.body, { status: trozo ? 206 : 200, headers: h });
    }
    if (req.method === 'PUT') {
      if (!env.CLAVE) return di('Al Worker le falta el secreto CLAVE.', 403);
      if (req.headers.get('X-Clave') !== env.CLAVE) return di('La contraseña de subida no es correcta.', 401);
      const n = +req.headers.get('Content-Length'); if (!n || n > 95e6) return di('Ese archivo es demasiado grande.', 413);
      if ((await lista()).reduce((s, f) => s + f.tam, 0) + n > TOPE) return di('El almacén está lleno: casi 10 GB.', 507);
      await env.CUBO.put(nombre, req.body, { httpMetadata: { contentType: req.headers.get('Content-Type') || 'application/octet-stream' } });
      return Response.json({ bien: true }, { headers: cab });
    }
    return di('No se puede.', 405);
  }
};
