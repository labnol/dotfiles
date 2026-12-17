#!/bin/sh
set -eu
cd "$(dirname "$0")/commands"
export CLANG_MODULE_CACHE_PATH="${TMPDIR:-/tmp}/shortcut-build-$(id -u)"
for tool in capture/context capture/prompt media/utility media/voice; do
  /usr/bin/xcrun clang -fobjc-arc -O2 -framework Cocoa -framework ApplicationServices -framework Vision -framework CoreAudio "$tool.m" -o "$tool"
done
/usr/bin/python3 -B capture/test_capture.py
