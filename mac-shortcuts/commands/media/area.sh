#!/bin/sh
set -eu
case "$1" in
 snag) app='Snagit';;
 shot) app='Shottr';;
 lens) /usr/sbin/screencapture -i -c -t png || exit 0
       exec "$(dirname "$0")/utility" lensclip;;
 *) exit 1;;
esac
dir="$HOME/Pictures/Shortcut Captures"
mkdir -p "$dir"
file="$dir/$(date +%Y-%m-%d_%H-%M-%S)-$app-$$.png"
/usr/sbin/screencapture -i -t png "$file" || exit 0
[ -s "$file" ] || exit 0
/usr/bin/open -a "$app" "$file" || { echo "Saved in Pictures/Shortcut Captures. Could not open $app"; exit 1; }
