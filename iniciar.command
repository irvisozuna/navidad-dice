#!/bin/sh
# Lanzador de "La familia dice: Navidad" para Mac y Linux.
# Mac: doble clic en este archivo. Linux o terminal: sh iniciar.command
cd "$(dirname "$0")" || exit 1
PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"   # donde suelen instalar Node el instalador oficial y Homebrew

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "  Falta Node.js, el programa que hace funcionar el juego."
  echo "  Descarga la versión LTS de https://nodejs.org, instálala y vuelve a abrir este archivo."
  echo ""
  (open https://nodejs.org/es/download || xdg-open https://nodejs.org/es/download) >/dev/null 2>&1
  exit 1
fi
if ! node -e "process.exit(parseInt(process.versions.node) < 18 ? 1 : 0)"; then
  echo ""
  echo "  Tienes Node.js $(node -v) y el juego necesita la versión 18 o más nueva."
  echo "  Actualízalo desde https://nodejs.org y vuelve a abrir este archivo."
  echo ""
  exit 1
fi

echo ""
echo "  Arrancando La familia dice: Navidad. Deja esta ventana abierta mientras juegan."
exec node server.js --abrir
