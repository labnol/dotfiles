#!/bin/bash
# Mac setup for the dotfiles repository. Compatible with Apple's Bash 3.2.
set -eu
usage() {
  echo 'Usage: ./bootstrap.sh [--preview | --install | --build-only] [--extras]'
  echo 'Preview is the default. Extras add secondary apps to preview or install.'
}
mode=preview
extras=no
selected=no
for arg in "$@"; do
  case "$arg" in
    --preview|--install|--build-only)
      if [ "$selected" = yes ]; then usage >&2; exit 2; fi
      selected=yes; mode=${arg#--} ;;
    --extras) extras=yes ;;
    --help|-h) usage; exit 0 ;;
    *) usage >&2; exit 2 ;;
  esac
done
if [ "$mode" = build-only ] && [ "$extras" = yes ]; then usage >&2; exit 2; fi
fail() { printf '%s\n' "$*" >&2; exit 1; }
[ "$(uname -s)" = Darwin ] || fail 'This setup requires macOS.'
root=$(cd "$(dirname "$0")" && pwd -P)
cd "$root"
[ -f mac-shortcuts/build.sh ] && [ -f mac-shortcuts/bindings.js ] || fail 'Place bootstrap.sh beside the mac-shortcuts folder in your dotfiles checkout.'
echo "Mac setup ($mode) in $root"
if ! xcode-select -p >/dev/null 2>&1 || ! xcrun --find clang >/dev/null 2>&1; then
  echo 'Install Apple Command Line Tools with xcode-select --install and run again.'
  if [ "$mode" != preview ]; then exit 1; fi
fi
app_exists() { [ -d "/Applications/$1.app" ] || [ -d "$HOME/Applications/$1.app" ]; }
problems=0
package() {
  local kind=$1 token=$2 label=$3
  if [ "$kind" = cask ] && app_exists "$label"; then
    echo "Present  $label"; return
  fi
  local inventory="$formulae"
  if [ "$kind" = cask ]; then inventory="$casks"; fi
  if grep -Fxq "$token" <<< "$inventory"; then
    echo "Managed  $token"; return
  fi
  if [ "$mode" = preview ]; then echo "Planned  brew install --$kind $token"; return; fi
  if ! brew install "--$kind" "$token"; then
    echo "Failed   $token. Check the Homebrew message above and retry." >&2
    problems=$((problems+1))
  fi
}
if [ "$mode" != build-only ]; then
  if ! command -v brew >/dev/null; then
    for bin in /opt/homebrew/bin /usr/local/bin; do
      if [ -x "$bin/brew" ]; then export PATH="$bin:$PATH"; break; fi
    done
  fi
  if ! command -v brew >/dev/null; then
    echo 'Install Homebrew from https://brew.sh and rerun setup.'
    if [ "$mode" = install ]; then exit 1; fi
  fi
  formulae=''
  casks=''
  if command -v brew >/dev/null; then
    formulae=$(brew list --formula -1) || fail 'Cannot read Homebrew formula inventory. No installs attempted.'
    casks=$(brew list --cask -1) || fail 'Cannot read Homebrew cask inventory. No installs attempted.'
  fi
  # Use the shell tools from Brewfile without its legacy sesh/tmux dependency.
  for tool in pure fzf zoxide zsh-syntax-highlighting todoist-cli; do
    package formula "$tool" "$tool"
  done
  package cask raycast Raycast
  package cask google-chrome 'Google Chrome'
  package cask visual-studio-code 'Visual Studio Code'
  package cask todoist Todoist
  if app_exists Magnet || app_exists RectanglePro || app_exists 'Rectangle Pro'; then
    echo 'Window manager present. Skipping Rectangle to avoid conflicting shortcuts.'
  else
    package cask rectangle Rectangle
  fi
  if [ "$extras" = yes ]; then
    package cask ghostty Ghostty
    package cask zed Zed
    package cask shottr Shottr
    package cask cleanshot CleanShot\ X
    package cask spotify Spotify
    package cask 1password 1Password
    package cask whatsapp WhatsApp
    package cask claude Claude
    package cask chatgpt ChatGPT
  fi
fi
if [ "$mode" = preview ]; then
  echo 'Planned  build three native helpers and run mocked Todoist tests'
else
  /bin/sh mac-shortcuts/build.sh
  for bin in capture/context capture/prompt media/utility; do
    [ -x "mac-shortcuts/commands/$bin" ] || fail "Missing helper $bin"
  done
  echo 'Built and checked three native helpers.'
fi
echo 'Manual setup checklist'
for app in Cursor Gemini Rex Snagit; do
  if ! app_exists "$app"; then echo "  Check or install $app separately if needed."; fi
done
cat <<CHECK
  Review shell and editor files before copying. Existing preferences are untouched.
  Install Oh My Zsh separately if using the repo's .zshrc.
  Sign in to Todoist CLI separately and verify with td auth status.
  In Raycast add this Script Commands folder once, replacing any old registration
  $root/mac-shortcuts/commands
  Set Caps Lock to Hyper (Ctrl+Option+Command), tap for Escape.
  Use mac-shortcuts/Shortcut-Studio.html to restore aliases and hotkeys.
  Install Gmail, Helpdesk, X and YouTube as Chrome apps.
  Set Raycast dictation to a double-tap of right Command.
  Set Gemini's own shortcuts in Gemini Settings.
  Set Quick Add to Hyper N and Quick Ramble to Hyper Shift N in Todoist.
  Restore window layouts in one window manager. Configure Vimium.
  Grant Accessibility, screen recording and microphone access only as needed.
  Test the note preview on a public page and cancel before saving.
CHECK
if [ "$problems" -gt 0 ]; then fail "$problems installs failed. Resolve them and rerun --install."; fi
if [ "$mode" = preview ]; then echo 'Preview only. Run ./bootstrap.sh --install to proceed.'; fi
