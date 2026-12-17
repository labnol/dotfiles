#!/bin/sh
# @raycast.schemaVersion 1
# @raycast.title Save with Note to Todoist Inbox
# @raycast.mode silent
# @raycast.icon 📥
# @raycast.description Save the current Chrome page or selected text. Leave the source open.
exec /usr/bin/python3 -B "$(dirname "$0")/capture/inbox.py" note
