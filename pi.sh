#!/bin/bash
# Pulsa y Ataca: convierte una Raspberry Pi en la tele del juego.
#   Instalar:  curl -fsSL https://soseki2023.github.io/pulsa-y-ataca/pi.sh | bash
#   Quitar:    curl -fsSL https://soseki2023.github.io/pulsa-y-ataca/pi.sh | bash -s quitar
set -euo pipefail

principal() {
  local carpeta="$HOME/.local/share/pulsa-y-ataca"
  local inicio="$HOME/.config/autostart/pulsa-y-ataca.desktop"
  local menu="$HOME/.local/share/applications/pulsa-y-ataca.desktop"
  local escritorio; escritorio="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"

  if [ "$(id -u)" = 0 ]; then echo "Ejecútalo con tu usuario normal, sin sudo."; exit 1; fi

  if [ "${1:-}" = quitar ]; then
    rm -f "$inicio" "$menu" "$escritorio/pulsa-y-ataca.desktop"
    rm -rf "$carpeta"
    echo "Quitado. La Raspberry vuelve a arrancar en el escritorio."
    exit 0
  fi

  if ! command -v labwc >/dev/null && ! command -v lxsession >/dev/null && ! command -v wayfire >/dev/null; then
    echo "Hace falta Raspberry Pi OS con escritorio (no la versión Lite)."; exit 1
  fi

  echo "1/3 Instalando lo necesario…"
  sudo apt-get update -qq
  command -v chromium >/dev/null || command -v chromium-browser >/dev/null \
    || sudo apt-get install -y -qq chromium || sudo apt-get install -y -qq chromium-browser
  command -v curl >/dev/null && command -v zenity >/dev/null || sudo apt-get install -y -qq curl zenity
  fc-list 2>/dev/null | grep -qi 'NotoColorEmoji' || sudo apt-get install -y -qq fonts-noto-color-emoji

  echo "2/3 Preparando el juego…"
  mkdir -p "$carpeta" "$(dirname "$inicio")" "$(dirname "$menu")"
  cat > "$carpeta/tele.sh" <<'TELE'
#!/bin/bash
# Abre el juego a pantalla completa. Si el navegador se cae, lo vuelve a abrir.
WEB='https://soseki2023.github.io/pulsa-y-ataca'
DATOS="$HOME/.local/share/pulsa-y-ataca/navegador"
exec 9>"$HOME/.local/share/pulsa-y-ataca/abierto.lock"; flock -n 9 || exit 0
NAV="$(command -v chromium || command -v chromium-browser)"

while true; do
  # Espera a tener internet, hasta dos minutos.
  for _ in $(seq 40); do curl -fsS -m 5 -o /dev/null "$WEB/version.json" && break; sleep 3; done
  # Que no pregunte si restaurar la sesión después de un corte de luz.
  PREF="$DATOS/Default/Preferences"
  [ -f "$PREF" ] && sed -i 's/"exit_type":"[^"]*"/"exit_type":"Normal"/' "$PREF"
  "$NAV" --kiosk --user-data-dir="$DATOS" --no-first-run --no-default-browser-check --noerrdialogs \
    --disable-session-crashed-bubble --disable-infobars --disable-features=Translate --password-store=basic \
    --autoplay-policy=no-user-gesture-required --touch-events=enabled --disable-pinch \
    --overscroll-history-navigation=0 --lang=es "$WEB/tele.html?kiosko" 9>&-
  if [ $? -ne 0 ]; then sleep 3; continue; fi

  QUE="$(zenity --question --title='Pulsa y Ataca' --text='¿Qué quieres hacer?' --width=520 \
    --ok-label='Volver al juego' --cancel-label='Ir al escritorio' --extra-button='Apagar' 9>&-)"
  RES=$?
  [ "$QUE" = Apagar ] && { systemctl poweroff; exit 0; }
  [ $RES -eq 0 ] || exit 0
done
TELE
  chmod +x "$carpeta/tele.sh"
  curl -fsSL https://soseki2023.github.io/pulsa-y-ataca/icono.svg -o "$carpeta/icono.svg" 2>/dev/null || true
  printf '[Desktop Entry]\nType=Application\nName=Pulsa y Ataca\nExec=%s\nIcon=%s\nTerminal=false\nCategories=Game;\n' \
    "$carpeta/tele.sh" "$carpeta/icono.svg" | tee "$inicio" > "$menu"
  if [ -d "$escritorio" ]; then cp "$menu" "$escritorio/"; chmod +x "$escritorio/pulsa-y-ataca.desktop"; fi

  echo "3/3 Arranque directo y pantalla siempre encendida…"
  if command -v raspi-config >/dev/null; then
    sudo raspi-config nonint do_boot_behaviour B4 || echo "  Activa a mano el inicio de sesión automático en raspi-config."
    sudo raspi-config nonint do_blanking 1 || echo "  Desactiva a mano el apagado de pantalla en raspi-config."
  fi

  echo
  echo "Listo. Reinicia con:  sudo reboot"
}
principal "$@"
