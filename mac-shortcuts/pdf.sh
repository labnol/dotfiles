#!/bin/sh
# Rebuild Mac-Keyboard-Guide.pdf from Shortcut-Studio.html.
set -eu
cd "$(dirname "$0")"
profile=$(mktemp -d) # A separate profile, so this works while Chrome is open
trap 'rm -rf "$profile"' EXIT
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$profile" \
  --no-pdf-header-footer --print-to-pdf="$PWD/Mac-Keyboard-Guide.pdf" "file://$PWD/Shortcut-Studio.html"
