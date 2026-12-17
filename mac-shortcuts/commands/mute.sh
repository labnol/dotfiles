#!/bin/sh
# @raycast.schemaVersion 1
# @raycast.title Toggle Default Microphone Mute
# @raycast.mode silent
# @raycast.icon 🎙
exec "$(dirname "$0")/media/utility" mute
