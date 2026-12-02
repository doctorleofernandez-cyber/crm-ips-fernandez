#!/bin/sh
# Regenera light-theme.css (modo oscuro "noche cálida").
# Uso, desde la carpeta del proyecto:  sh herramientas/tema-oscuro/generar.sh
# - header.css: paleta (variables) · hand.css: reglas comunes
# - gen.py: traduce los colores claros de cada página a la paleta oscura
# - manual.css: retoques finales
D="$(cd "$(dirname "$0")" && pwd)"
P="$(cd "$D/../.." && pwd)"
TMP="$(mktemp)"
python3 -I "$D/gen.py" "$P" > "$TMP" || exit 1
{ cat "$D/header.css"; echo; cat "$D/hand.css"; echo
  printf '\n/* ── 3. AJUSTES POR PÁGINA ───────────────────────────────\n   Traducción de los colores claros de cada página a la paleta\n   nocturna. Solo aplican en modo oscuro y en su propia página. */\n\n'
  cat "$TMP"; echo; echo; cat "$D/manual.css"; } > "$P/light-theme.css"
rm -f "$TMP"
wc -l "$P/light-theme.css"
