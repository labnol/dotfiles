#!/bin/sh
# @raycast.schemaVersion 1
# @raycast.title Switch to Gmail
# @raycast.mode silent
# @raycast.icon 📧
# @raycast.description Switch to the open Gmail tab in Chrome, or open Gmail if there is none.
exec "$(dirname "$0")/chrome/tab.js" https://mail.google.com/mail/ https://mail.google.com/
