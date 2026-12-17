#!/bin/sh
# @raycast.schemaVersion 1
# @raycast.title Switch to Helpdesk
# @raycast.mode silent
# @raycast.icon 🎧
# @raycast.description Switch to the open Freshdesk agent tab in Chrome, or open the ticket queue if there is none.
set -eu
cd "$(dirname "$0")/chrome"
[ -f helpdesk.url ] || { echo 'Add your ticket queue address to commands/chrome/helpdesk.url'; exit 1; }
url=$(cat helpdesk.url)
site=$(echo "$url" | cut -d/ -f1-3)
# Agent pages are under /a/. The public support portal is on the same site.
exec ./tab.js "$site/a/" "$url"
