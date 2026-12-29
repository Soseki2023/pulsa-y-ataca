#!/bin/bash
# Pulsa y Ataca: convierte una Raspberry Pi en la tele del juego, con escritorio o sin él (Lite).
# No toca Pi-hole. La wifi solo cambia si lo eliges en el menú.
#   Instalar:  curl -fsSL https://soseki2023.github.io/pulsa-y-ataca/pi.sh | bash
#   Quitar:    curl -fsSL https://soseki2023.github.io/pulsa-y-ataca/pi.sh | bash -s quitar
set -euo pipefail

SERVICIO=/etc/systemd/system/pulsa-y-ataca.service
AYUDANTE=/usr/local/sbin/pulsa-y-ataca-wifi
PERMISO=/etc/sudoers.d/pulsa-y-ataca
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
    sudo rm -f /etc/chromium/policies/managed/pulsa-y-ataca.json "$PERMISO" "$AYUDANTE"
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
    instala cage chromium curl python3 fonts-noto-color-emoji dbus-user-session libpam-systemd \
      pipewire pipewire-pulse pipewire-alsa wireplumber
  else
    command -v chromium >/dev/null || command -v chromium-browser >/dev/null || instala chromium
    instala curl python3 fonts-noto-color-emoji
  fi

  echo "2/3 Preparando el juego…"
  mkdir -p "$carpeta" "$(dirname "$inicio")" "$(dirname "$menu")"
  local web="${PYA_WEB:-https://soseki2023.github.io/pulsa-y-ataca}" f
  for f in tele.sh servidor.py menu.html; do curl -fsSL "$web/pi/$f?$(date +%s)" -o "$carpeta/$f.nuevo"; done
  for f in tele.sh servidor.py menu.html; do mv "$carpeta/$f.nuevo" "$carpeta/$f"; done
  chmod +x "$carpeta/tele.sh"; rm -f "$carpeta/musica.py"
  # Cambiar de wifi desde el menú: un ayudante que solo sabe listar redes, conectarse a una y apagar.
  sudo tee "$AYUDANTE" >/dev/null <<'WIFI'
#!/bin/bash
PATH=/usr/sbin:/usr/bin:/sbin:/bin; export LC_ALL=C.UTF-8
case "${1:-}" in
  lista) nmcli radio wifi on; exec nmcli -t -f IN-USE,SIGNAL,SECURITY,SSID device wifi list --rescan yes ;;
  conecta)
    IFS= read -r CLAVE; [[ -n "${2:-}" && "$2" != -* ]] || exit 2
    if [ -n "$CLAVE" ]; then exec nmcli -w 40 device wifi connect "$2" password "$CLAVE"; else exec nmcli -w 40 device wifi connect "$2"; fi ;;
  apagar) [ -d /etc/pihole ] || exec systemctl poweroff ;;
  *) exit 2 ;;
esac
WIFI
  sudo chown root:root "$AYUDANTE"; sudo chmod 755 "$AYUDANTE"
  echo "$USER ALL=(root) NOPASSWD: $AYUDANTE" | sudo tee "$PERMISO" >/dev/null
  sudo chmod 440 "$PERMISO"; sudo visudo -cq -f "$PERMISO" || sudo rm -f "$PERMISO"
  # Permiso para que la página del juego abra el menú de la Raspberry sin preguntar.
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
Description=Vuzz en la pantalla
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
    echo "  Vídeos y música:    en el juego, toca «Conectar con Cloudflare» y escanea el código con tu móvil"
    echo "  Si no se ve nada:   journalctl -b -u pulsa-y-ataca -n 40 --no-pager"
    return
  fi

  printf '[Desktop Entry]\nType=Application\nName=Vuzz\nExec=%s\nIcon=%s\nTerminal=false\nCategories=Game;\n' \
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
