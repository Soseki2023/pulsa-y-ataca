#!/bin/bash
# Abre el juego a pantalla completa. Si el navegador se cae, lo vuelve a abrir.
WEB='https://soseki2023.github.io/pulsa-y-ataca'
DATOS="$HOME/.local/share/pulsa-y-ataca/navegador"
AQUI="$HOME/.local/share/pulsa-y-ataca"
exec 9>>"$AQUI/abierto.lock"
if ! flock -n 9; then
  [ -n "${PYA_LITE:-}" ] || exit 0
  # Ha quedado un juego anterior por detrás, quizá sonando: se cierra y se sigue con este.
  VIEJO="$(cat "$AQUI/pid" 2>/dev/null)"
  [ -n "$VIEJO" ] && grep -qs tele.sh "/proc/$VIEJO/cmdline" && kill "$VIEJO" $(pgrep -P "$VIEJO")
  pkill -f -- "--user-data-dir=$DATOS"; flock -w 5 9
fi
echo $$ > "$AQUI/pid"
NAV="$(command -v chromium || command -v chromium-browser)"
LITE="${PYA_LITE:-}"; EXTRA=()
[[ "$(locale charmap 2>/dev/null)" = UTF-8 ]] || { unset LC_ALL LC_CTYPE; export LANG=C.UTF-8; }
if [ -n "$LITE" ]; then
  EXTRA=(--ozone-platform=wayland)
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
# Menú, wifi, música y vídeos: un servidor que solo escucha dentro de la propia Raspberry.
MENU=http://127.0.0.1:8123
pkill -f -- "$AQUI/musica.py"; pkill -f -- "$AQUI/servidor.py"; sleep .3; rm -f "$AQUI/cerrar"
( while true; do python3 "$AQUI/servidor.py"; sleep 2; done ) >/dev/null 2>&1 9>&- &
SERVIDOR=$!
for _ in $(seq 20); do curl -fsS -m 1 -o /dev/null "$MENU/hay-menu" 2>/dev/null && break; sleep .3; done

while true; do
  # Que no pregunte si restaurar la sesión después de un corte de luz.
  PREF="$DATOS/Default/Preferences"
  [ -f "$PREF" ] && sed -i 's/"exit_type":"[^"]*"/"exit_type":"Normal"/' "$PREF"
  # Empieza en la página de la Raspberry, que espera a tener internet y pasa sola al juego.
  "$NAV" --kiosk --user-data-dir="$DATOS" --no-first-run --no-default-browser-check --noerrdialogs \
    --disable-session-crashed-bubble --disable-infobars --disable-features=Translate,LocalNetworkAccessChecks --password-store=basic \
    --autoplay-policy=no-user-gesture-required --touch-events=enabled --disable-pinch \
    --overscroll-history-navigation=0 --lang=es "${EXTRA[@]}" "$MENU/" 9>&-
  [ -f "$AQUI/cerrar" ] && { rm -f "$AQUI/cerrar"; kill "$SERVIDOR"; pkill -f -- "$AQUI/servidor.py"; exit 0; }      # «Cerrar el juego» en el menú
  sleep 2
done
