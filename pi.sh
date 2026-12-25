#!/bin/bash
# Pulsa y Ataca: convierte una Raspberry Pi en la tele del juego, con escritorio o sin él (Lite).
# No toca Pi-hole ni la red.
#   Instalar:  curl -fsSL https://soseki2023.github.io/pulsa-y-ataca/pi.sh | bash
#   Quitar:    curl -fsSL https://soseki2023.github.io/pulsa-y-ataca/pi.sh | bash -s quitar
set -euo pipefail

SERVICIO=/etc/systemd/system/pulsa-y-ataca.service
REGLA=/etc/udev/rules.d/99-pulsa-y-ataca.rules

# Instala sin quitar nunca nada de lo que ya hay.
instala() {
  if LC_ALL=C apt-get -s install --no-install-recommends "$@" | grep '^Remv'; then
    echo "Para instalarlo habría que quitar esos paquetes. Lo dejo sin tocar nada."; exit 1
  fi
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends "$@" </dev/null
}

principal() {
  local carpeta="$HOME/.local/share/pulsa-y-ataca"
  local inicio="$HOME/.config/autostart/pulsa-y-ataca.desktop"
  local menu="$HOME/.local/share/applications/pulsa-y-ataca.desktop"
  local escritorio; escritorio="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"

  if [ "$(id -u)" = 0 ]; then echo "Ejecútalo con tu usuario normal, sin sudo."; exit 1; fi

  if [ "${1:-}" = quitar ]; then
    sudo rm -f /etc/chromium/policies/managed/pulsa-y-ataca.json
    if [ -f "$SERVICIO" ]; then
      sudo systemctl disable --now pulsa-y-ataca.service || true
      sudo rm -f "$SERVICIO" "$REGLA"; sudo udevadm control --reload; sudo systemctl daemon-reload
      sudo systemctl start getty@tty1.service || true
    fi
    rm -f "$inicio" "$menu" "$escritorio/pulsa-y-ataca.desktop"
    rm -rf "$carpeta"
    echo "Quitado. La Raspberry vuelve a arrancar como antes."
    exit 0
  fi

  local lite=no
  command -v labwc >/dev/null || command -v lxsession >/dev/null || command -v wayfire >/dev/null || lite=si
  [ -f "$SERVICIO" ] && lite=si

  echo "1/3 Instalando lo necesario…"
  sudo apt-get update -qq
  if [ $lite = si ]; then
    echo "  Sin escritorio: pongo solo una pantalla mínima para el juego."
    if [ "$(df --output=avail -m / | tail -1)" -lt 2000 ]; then echo "Hacen falta 2 GB libres en la tarjeta."; exit 1; fi
    instala cage chromium zenity curl python3 fonts-noto-color-emoji dbus-user-session libpam-systemd \
      pipewire pipewire-pulse pipewire-alsa wireplumber adwaita-icon-theme
  else
    command -v chromium >/dev/null || command -v chromium-browser >/dev/null || instala chromium
    instala curl zenity python3 fonts-noto-color-emoji
  fi

  echo "2/3 Preparando el juego…"
  mkdir -p "$carpeta" "$(dirname "$inicio")" "$(dirname "$menu")"
  cat > "$carpeta/tele.sh" <<'TELE'
#!/bin/bash
# Abre el juego a pantalla completa. Si el navegador se cae, lo vuelve a abrir.
WEB='https://soseki2023.github.io/pulsa-y-ataca'
DATOS="$HOME/.local/share/pulsa-y-ataca/navegador"
exec 9>"$HOME/.local/share/pulsa-y-ataca/abierto.lock"; flock -n 9 || exit 0
NAV="$(command -v chromium || command -v chromium-browser)"
LITE="${PYA_LITE:-}"; EXTRA=()
# Los textos del menú llevan tildes: hace falta un idioma con UTF-8.
[[ "$(locale charmap 2>/dev/null)" = UTF-8 ]] || { unset LC_ALL LC_CTYPE; export LANG=C.UTF-8; }
if [ -n "$LITE" ]; then
  EXTRA=(--ozone-platform=wayland); export GDK_BACKEND=wayland
  # Sonido por el HDMI. Para otra salida, escribe parte de su nombre (wpctl status -n) en el archivo «salida».
  ( SALIDA="$(cat "$HOME/.local/share/pulsa-y-ataca/salida" 2>/dev/null || echo hdmi)"
    for N in $(seq 40); do
      ID="$(wpctl status -n | sed -n '/Sinks:/,/Sources:/p' | grep -i -- "$SALIDA" | grep -oE '[0-9]+\.' | head -1 | tr -d .)"
      [ -n "$ID" ] && { wpctl set-mute "$ID" 0; wpctl set-volume "$ID" 1.0; wpctl set-default "$ID" && break; }
      # Si la pantalla se enchufó tarde, el sistema de sonido no la ve hasta que se reinicia.
      [ "$N" = 6 ] && systemctl --user restart wireplumber
      # Y si aun así no la ofrece, se crea la salida a mano en el HDMI que tenga altavoces.
      if [ "$N" = 14 ] && [ "$SALIDA" = hdmi ]; then
        for C in 0 1; do
          grep -q 'sad_count[[:space:]]*[1-9]' /proc/asound/vc4hdmi$C/eld* || continue
          pw-cli create-node adapter "{ factory.name=api.alsa.pcm.sink node.name=hdmi-juego node.description=Pantalla media.class=Audio/Sink api.alsa.path=\"sysdefault:CARD=vc4hdmi$C\" audio.format=S16LE audio.rate=48000 audio.channels=2 audio.position=[FL,FR] object.linger=true }"
          break
        done
      fi
      sleep 1
    done ) >/dev/null 2>&1 9>&- &
fi
# En una Raspberry con Pi-hole no se ofrece apagar: dejaría la casa sin DNS.
FUERA='Ir al escritorio'; [ -n "$LITE" ] && FUERA='Cerrar el juego'
APAGAR=(--extra-button='Apagar'); [ -d /etc/pihole ] && APAGAR=()

# La música de ~/musica, solo para el navegador de esta Raspberry.
python3 "$HOME/.local/share/pulsa-y-ataca/musica.py" >/dev/null 2>&1 9>&- &

while true; do
  # Espera a tener internet, hasta dos minutos.
  for _ in $(seq 40); do curl -fsS -m 5 -o /dev/null "$WEB/version.json" && break; sleep 3; done
  # Que no pregunte si restaurar la sesión después de un corte de luz.
  PREF="$DATOS/Default/Preferences"
  [ -f "$PREF" ] && sed -i 's/"exit_type":"[^"]*"/"exit_type":"Normal"/' "$PREF"
  "$NAV" --kiosk --user-data-dir="$DATOS" --no-first-run --no-default-browser-check --noerrdialogs \
    --disable-session-crashed-bubble --disable-infobars --disable-features=Translate,LocalNetworkAccessChecks --password-store=basic \
    --autoplay-policy=no-user-gesture-required --touch-events=enabled --disable-pinch \
    --overscroll-history-navigation=0 --lang=es "${EXTRA[@]}" "$WEB/tele.html?kiosko" 9>&-
  if [ $? -ne 0 ]; then sleep 3; continue; fi

  QUE="$(zenity --question --title='Pulsa y Ataca' --text='¿Qué quieres hacer?' --width=520 \
    --ok-label='Volver al juego' --cancel-label="$FUERA" "${APAGAR[@]}" 9>&-)"
  RES=$?
  [ "$QUE" = Apagar ] && { systemctl poweroff; exit 0; }
  [ $RES -eq 1 ] && exit 0      # con cualquier otro resultado, vuelve al juego
done
TELE
  chmod +x "$carpeta/tele.sh"
  mkdir -p "$HOME/musica"
  cat > "$carpeta/musica.py" <<'MUSICA'
# Enseña al juego las canciones de ~/musica y los vídeos que haya en la carpeta personal. Solo escucha dentro de la propia Raspberry.
import json, os, re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse
RAIZ = os.path.realpath(os.path.expanduser('~/musica'))
ORIGEN = os.environ.get('PYA_ORIGEN', 'https://soseki2023.github.io')
CASA = os.path.dirname(RAIZ)
VIDEO = re.compile(r'\[([\w-]{11})\]\.(mkv|mp4|webm|mov|m4v)$', re.I)      # «Nombre [código].mkv»
AUDIO = re.compile(r'\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$', re.I)

class Musica(BaseHTTPRequestHandler):
    def cabeceras(self, codigo, tipo='text/plain', largo=0):
        self.send_response(codigo)
        self.send_header('Access-Control-Allow-Origin', ORIGEN)
        self.send_header('Access-Control-Allow-Private-Network', 'true')
        self.send_header('Content-Type', tipo)
        self.send_header('Content-Length', str(largo))
        self.end_headers()
    def do_OPTIONS(self): self.cabeceras(204)
    def do_GET(self):
        u = urlparse(self.path)
        if u.path == '/lista':
            l = []
            for d, _, fs in os.walk(RAIZ):
                for f in sorted(fs):
                    p = os.path.join(d, f)
                    if AUDIO.search(f) and not VIDEO.search(f) and not f.startswith('.'): l.append({'f': os.path.relpath(p, RAIZ), 't': os.path.getsize(p)})
            b = json.dumps(l).encode(); self.cabeceras(200, 'application/json', len(b)); self.wfile.write(b); return
        if u.path == '/videos':
            v = {}
            for d, ds, fs in os.walk(CASA):
                ds[:] = [x for x in ds if not x.startswith('.')]
                for f in fs:
                    c = VIDEO.search(f)
                    if c: v[c[1]] = os.path.relpath(os.path.join(d, f), CASA)
            b = json.dumps(v).encode(); self.cabeceras(200, 'application/json', len(b)); self.wfile.write(b); return
        if u.path == '/video': return self.video(parse_qs(u.query).get('f', [''])[0])
        p = os.path.realpath(os.path.join(RAIZ, parse_qs(u.query).get('f', [''])[0]))
        if u.path != '/cancion' or not p.startswith(RAIZ + os.sep) or not AUDIO.search(p) or not os.path.isfile(p): return self.cabeceras(404)
        self.cabeceras(200, 'application/octet-stream', os.path.getsize(p))
        with open(p, 'rb') as f:
            while b := f.read(1 << 18): self.wfile.write(b)
    def video(self, f):
        p = os.path.realpath(os.path.join(CASA, f))
        if not p.startswith(CASA + os.sep) or not VIDEO.search(p) or not os.path.isfile(p): return self.cabeceras(404)
        n = os.path.getsize(p); a, z = 0, n - 1; m = re.match(r'bytes=(\d+)-(\d*)$', self.headers.get('Range', ''))
        if m: a = int(m[1]); z = min(int(m[2] or z), z)
        if a > z: return self.cabeceras(416)
        self.send_response(206 if m else 200)
        self.send_header('Access-Control-Allow-Origin', ORIGEN)
        self.send_header('Content-Type', 'video/mp4' if p.lower().endswith(('mp4', 'm4v', 'mov')) else 'video/webm')
        self.send_header('Accept-Ranges', 'bytes')
        if m: self.send_header('Content-Range', f'bytes {a}-{z}/{n}')
        self.send_header('Content-Length', str(z - a + 1)); self.end_headers()
        try:
            with open(p, 'rb') as g:
                g.seek(a); q = z - a + 1
                while q > 0 and (b := g.read(min(1 << 18, q))): self.wfile.write(b); q -= len(b)
        except (BrokenPipeError, ConnectionResetError): pass
    def log_message(self, *a): pass

ThreadingHTTPServer(('127.0.0.1', 8123), Musica).serve_forever()
MUSICA
  # Permiso para que la página del juego lea esa música sin preguntar.
  sudo mkdir -p /etc/chromium/policies/managed
  echo '{"LocalNetworkAccessAllowedForUrls":["https://soseki2023.github.io"]}' | sudo tee /etc/chromium/policies/managed/pulsa-y-ataca.json >/dev/null
  curl -fsSL https://soseki2023.github.io/pulsa-y-ataca/icono.svg -o "$carpeta/icono.svg" 2>/dev/null || true

  echo "3/3 Arranque directo…"
  if [ $lite = si ]; then
    # El mando por HDMI (CEC) se presenta como ratón y deja un puntero fijo en la pantalla.
    echo 'SUBSYSTEM=="input", ATTRS{name}=="vc4-hdmi*", ENV{LIBINPUT_IGNORE_DEVICE}="1"' | sudo tee "$REGLA" >/dev/null
    sudo udevadm control --reload && sudo udevadm trigger --subsystem-match=input --action=change && sudo udevadm settle || true
    sudo tee "$SERVICIO" >/dev/null <<UNIDAD
[Unit]
Description=Pulsa y Ataca en la pantalla
Wants=dbus.socket systemd-logind.service
After=dbus.socket systemd-logind.service systemd-user-sessions.service plymouth-quit-wait.service getty@tty1.service sound.target
Conflicts=getty@tty1.service
ConditionPathExists=/dev/tty0
OnSuccess=getty@tty1.service
StartLimitIntervalSec=0

[Service]
Type=simple
User=$USER
WorkingDirectory=$HOME
PAMName=login
TTYPath=/dev/tty1
TTYReset=yes
TTYVHangup=yes
TTYVTDisallocate=yes
StandardInput=tty-fail
StandardOutput=journal
StandardError=journal
UtmpIdentifier=tty1
UtmpMode=user
# Sin ratón ni táctil enchufados, cage no arrancaría.
Environment=PYA_LITE=1 LANG=C.UTF-8 XDG_SESSION_TYPE=wayland WLR_LIBINPUT_NO_DEVICES=1
ExecStart=/usr/bin/cage -s -- $carpeta/tele.sh
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIDAD
    sudo systemctl daemon-reload
    sudo systemctl enable -q pulsa-y-ataca.service
    systemctl --user daemon-reload 2>/dev/null || true
    systemctl --user start pipewire pipewire-pulse wireplumber 2>/dev/null || true
    sudo systemctl restart pulsa-y-ataca.service
    echo
    echo "Listo. El juego tiene que estar saliendo en la pantalla, sin reiniciar."
    echo "  Volver a abrirlo:   sudo systemctl start pulsa-y-ataca"
    echo "  Cerrarlo:           sudo systemctl stop pulsa-y-ataca"
    echo "  Música para la ronda musical:  copia las canciones en ~/musica"
    echo "  Si no se ve nada:   journalctl -b -u pulsa-y-ataca -n 40 --no-pager"
    return
  fi

  printf '[Desktop Entry]\nType=Application\nName=Pulsa y Ataca\nExec=%s\nIcon=%s\nTerminal=false\nCategories=Game;\n' \
    "$carpeta/tele.sh" "$carpeta/icono.svg" | tee "$inicio" > "$menu"
  if [ -d "$escritorio" ]; then cp "$menu" "$escritorio/"; chmod +x "$escritorio/pulsa-y-ataca.desktop"; fi

  if command -v raspi-config >/dev/null; then
    sudo raspi-config nonint do_boot_behaviour B4 || echo "  Activa a mano el inicio de sesión automático en raspi-config."
    sudo raspi-config nonint do_blanking 1 || echo "  Desactiva a mano el apagado de pantalla en raspi-config."
  fi

  echo
  echo "Listo. Reinicia con:  sudo reboot"
}
principal "$@"
