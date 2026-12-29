# Menú y wifi de la Raspberry. Solo escucha dentro de la propia Raspberry.
import json, os, re, secrets, subprocess, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
ORIGEN = os.environ.get('PYA_ORIGEN', 'https://soseki2023.github.io')

AQUI = os.path.dirname(os.path.abspath(__file__))
WEB = os.environ.get('PYA_WEB', 'https://soseki2023.github.io/pulsa-y-ataca')
AYUDANTE = os.environ.get('PYA_AYUDANTE', '/usr/local/sbin/pulsa-y-ataca-wifi')
PIHOLE, LITE, LLAVE = os.path.isdir('/etc/pihole'), bool(os.environ.get('PYA_LITE')), secrets.token_urlsafe(24)

def orden(*a, entrada=None, tope=60):
    try: r = subprocess.run(a, input=entrada, capture_output=True, text=True, timeout=tope); return r.returncode, r.stdout
    except Exception: return 1, ''
def campos(l): return [re.sub(r'\\(.)', r'\1', x) for x in re.split(r'(?<!\\):', l)]      # nmcli separa con «:» y escapa los del nombre
def internet():
    try: return urllib.request.urlopen(WEB + '/version.json', timeout=5).status == 200
    except Exception: return False
def estado():
    red, cable = '', False
    for l in orden('nmcli', '-t', '-f', 'TYPE,STATE,CONNECTION', 'device', tope=8)[1].splitlines():
        c = campos(l)
        if len(c) > 2 and c[1].startswith('connected'):
            if c[0] == 'wifi': red = c[2]
            if c[0] == 'ethernet': cable = True
    return {'internet': internet(), 'red': red, 'cable': cable, 'pihole': PIHOLE, 'lite': LITE}
def redes():
    guardadas = {campos(l)[0] for l in orden('nmcli', '-t', '-f', 'NAME', 'connection', 'show', tope=8)[1].splitlines()}; r = {}
    for l in orden('sudo', '-n', AYUDANTE, 'lista')[1].splitlines():
        c = campos(l)
        if len(c) < 4 or not c[3]: continue
        n = {'n': c[3], 's': int(c[1] or 0), 'c': c[2] not in ('', '--'), 'u': c[0] == '*', 'g': c[3] in guardadas}; v = r.get(c[3])
        if v: n['s'], n['u'] = max(n['s'], v['s']), n['u'] or v['u']
        r[c[3]] = n
    return sorted(r.values(), key=lambda x: (not x['u'], -x['s']))

class Musica(BaseHTTPRequestHandler):
    def cabeceras(self, codigo, tipo='text/plain', largo=0):
        self.send_response(codigo)
        self.send_header('Access-Control-Allow-Origin', ORIGEN)
        self.send_header('Access-Control-Allow-Private-Network', 'true')
        self.send_header('Content-Type', tipo)
        self.send_header('Content-Length', str(largo))
        self.end_headers()
    def do_OPTIONS(self): self.cabeceras(204)
    def json(self, x):
        b = json.dumps(x).encode(); self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def propia(self): return self.headers.get('Host') == '127.0.0.1:8123'
    # Lo que cambia algo solo se acepta desde la página del menú, que es la única que conoce la llave.
    def do_POST(self):
        if not self.propia() or self.headers.get('X-Llave') != LLAVE: return self.cabeceras(403)
        d = json.loads(self.rfile.read(min(int(self.headers.get('Content-Length') or 0), 4096)) or b'{}')
        if self.path == '/redes': return self.json(redes())
        if self.path == '/conecta':
            red, clave = str(d.get('red', '')), str(d.get('clave', ''))
            if not red or '\n' in red + clave: return self.cabeceras(400)
            ok = orden('sudo', '-n', AYUDANTE, 'conecta', red, entrada=clave + '\n')[0] == 0
            return self.json({'ok': ok, 'internet': ok and any(internet() for _ in range(3))})
        if self.path == '/apagar' and not PIHOLE: self.json({}); orden('sudo', '-n', AYUDANTE, 'apagar'); return
        if self.path == '/cerrar':
            open(os.path.join(AQUI, 'cerrar'), 'w').close(); self.json({})
            orden('pkill', '-f', '--', '--user-data-dir=' + os.path.join(AQUI, 'navegador')); return
        self.cabeceras(404)
    def do_GET(self):
        u = urlparse(self.path)
        if u.path in ('/', '/menu') and self.propia():
            b = open(os.path.join(AQUI, 'menu.html'), encoding='utf-8').read().replace('{{LLAVE}}', LLAVE).replace('{{WEB}}', WEB).encode()
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('X-Frame-Options', 'DENY'); self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        if u.path == '/estado': return self.json(estado())
        if u.path == '/hay-menu': return self.cabeceras(200)
        self.cabeceras(404)
    def log_message(self, *a): pass

ThreadingHTTPServer(('127.0.0.1', 8123), Musica).serve_forever()
