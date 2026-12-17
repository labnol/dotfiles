#!/bin/sh
# @raycast.schemaVersion 1
# @raycast.title Read Clipboard Image Text
# @raycast.mode silent
# @raycast.icon 📷
exec "$(dirname "$0")/media/utility" ocr
