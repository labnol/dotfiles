# dotfiles

My shell, git, vim, tmux, [Zed](https://zed.dev), VS Code, [Cursor](https://cursor.com), [Antigravity IDE](https://antigravity.google) and [Herdr](https://herdr.dev) settings for macOS (Apple Silicon). Copy whichever files or sections you like into your own config.

My keyboard shortcuts, Raycast commands and printable cheatsheet are in [macos-shortcuts](https://github.com/labnol/macos-shortcuts).

## What's inside

| Path                             | Goes to                                                            | What it does                                                                                                                                                                                                             |
| -------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.zshrc`                         | `~/.zshrc`                                                         | Oh My Zsh with the [Pure](https://github.com/sindresorhus/pure) prompt, history without duplicates, lazy-loaded nvm, colored `history`, an `rm` that moves files to the Bin, npm and port shortcuts, plus fzf and zoxide |
| `.zprofile`                      | `~/.zprofile`                                                      | Homebrew and Docker on `PATH`                                                                                                                                                                                            |
| `.gitconfig`                     | `~/.gitconfig`                                                     | Zed as the git editor; loads your identity from `~/.gitconfig.local`                                                                                                                                                     |
| `.vimrc`                         | `~/.vimrc`                                                         | Line numbers, cursor line, soft wrap, system clipboard                                                                                                                                                                   |
| `.tmux.conf`                     | `~/.tmux.conf`                                                     | Shift+Enter, notifications and clipboard for [Claude Code](https://claude.com/claude-code) inside tmux, a grey top status bar that names windows by title and folder, vim-style pane keys and a sesh session picker      |
| `zed-settings.jsonc`             | `~/.config/zed/settings.json`                                      | Vim mode, AI and telemetry off, quiet UI, Ayu Mirage theme                                                                                                                                                               |
| `vscode-settings.jsonc`          | `~/Library/Application Support/Code/User/settings.json`            | Prettier and ESLint fixes on save, the rich Markdown editor for `.md` files, a quiet writing layout for Markdown and MDX source, built-in AI off, Claude Code in the side bar                                            |
| `vscode-keybindings.jsonc`       | `~/Library/Application Support/Code/User/keybindings.json`         | Shift+Enter for a new line in Claude Code in the terminal, and Cmd+Shift+0 to open Claude Code in the side bar                                                                                                           |
| `cursor-settings.jsonc`          | `~/Library/Application Support/Cursor/User/settings.json`          | The same editor and Markdown setup as VS Code, with Solarized Light, darker prose text and Cursor's agent settings                                                                                                       |
| `antigravity-ide-settings.jsonc` | `~/Library/Application Support/Antigravity IDE/User/settings.json` | The VS Code setup for Antigravity IDE, which is built on an older VS Code: older setting names where they changed, and no rich Markdown editor                                                                           |
| `docs.code-snippets`             | the `snippets/` folder next to `settings.json`                     | Markdown and MDX snippets for docs pages: screenshot, tip, note, steps and a page template. Works in VS Code, Cursor and Antigravity IDE                                                                                 |
| `herdr-settings.jsonc`           | `~/.config/herdr-app/settings.json`                                | Google Sans Code at 15px with ligatures, no copy on select, always dark, agent sounds on, telemetry off (remove the comments when you copy it)                                                                           |
| `Brewfile`                       |                                                                    | The CLI tools `.zshrc` needs, plus my extras (commented out)                                                                                                                                                             |

`.zshrc`, `.vimrc`, `.tmux.conf` and the Zed, VS Code, Cursor, Antigravity IDE and Herdr settings have a comment on every setting explaining what it does, so they're worth reading even if you don't copy them.

## Highlights

The bits of `.zshrc` most worth stealing. Each one stands alone, so you can paste it into your own `.zshrc`.

**nvm without the slow startup.** Loading nvm normally adds about 200ms to every new shell. Instead, `.zshrc` puts your default Node version on `PATH` straight away, so `node`, `npm`, `npx` and global tools work immediately, and only loads nvm the first time you type `nvm`. See the "Node.js (nvm, loaded lazily)" section.

**An `rm` you can undo.** In interactive shells, `rm` moves files to the Bin using macOS's built-in `trash` command (macOS 15+), so mistakes can be recovered. Habits like `rm -rf node_modules` still work: flags trash doesn't accept are dropped. Scripts still get the real `rm`, and `command rm` deletes permanently. See the "Safer rm" section.

**A colored, shorter `history`.** `history` shows the last 30 commands, colored like the syntax highlighting as you type: commands green, flags cyan, quoted text yellow, and `|`, `&&`, `;` magenta. `history 1` (or `hall`) shows everything. When piped, the output is plain and complete, so `history | grep foo` still searches all of it, and `hg foo` is a shortcut for that. Needs Oh My Zsh, because it wraps Oh My Zsh's `omz_history`. See the "History" section.

**No duplicate history entries.** Four `setopt` lines keep one copy of each command, so Up-arrow and Ctrl-R don't step through the same command over and over. See the "History" section.

**npm shortcuts.** `nr` (npm run), `nb` (build), `nd` (dev) and `ni` (install), plus `ncu` / `ncuu` to check for and apply dependency updates, and `ncui` to apply and install them in one go. `nfresh` deletes `node_modules` and `package-lock.json` and reinstalls. Tab completion still works, so `nr <Tab>` lists your scripts.

**Free up a port.** When a dev server won't start because "port already in use", `port 3000` shows what's listening there and `killport 3000` stops it. See the "Local dev servers" part of the "Aliases" section.

**Claude Code shortcuts.** `c` starts a session, `cc` continues the last one in this folder and `cr` picks one to resume. `cw` runs in its own git worktree, `cplan` starts in plan mode, `cpr 21` resumes the session linked to a PR, and `cbg` / `ca` start and list background sessions. Without opening a session, `ask` gives a quick answer and `think` takes longer for harder questions (both fine with `?` in them), `cmsg` writes a commit message for your staged changes, and `npm run build 2>&1 | why` explains an error. `cc` takes the place of the C compiler only when you type it yourself; scripts still get the real one. See the "Claude Code" part of the "Aliases" section.

## Using these files

Open a file on GitHub and copy the parts you want into the matching file in your home folder (see the "Goes to" column above). Back up your own file first if you're replacing it wholesale.

The `.zshrc` expects [Homebrew](https://brew.sh), [Oh My Zsh](https://ohmyz.sh) and a few CLI tools. To install the tools:

```bash
brew bundle --file=Brewfile
```

If you use `.gitconfig` as is, add your identity:

```bash
git config --file ~/.gitconfig.local user.name  "Your Name"
git config --file ~/.gitconfig.local user.email "you@example.com"
```

## Local, private settings

These files are loaded if they exist, and they're never committed:

- `~/.zshrc.local`: API keys, tokens, machine-specific aliases
- `~/.gitconfig.local`: name, email, signing key

## Notes

- The `rm` override needs macOS 15 or later, for the built-in `trash` command. It only applies in interactive shells. Use `command rm` to delete permanently.
- The Zed config uses the [Google Sans Code](https://fonts.google.com/specimen/Google+Sans+Code) font and the Catppuccin icon theme extension. Install both, or change those lines.
- The VS Code, Cursor and Antigravity IDE settings use the same font, plus these extensions: Prettier (`esbenp.prettier-vscode`), MDX (`unifiedjs.vscode-mdx`) and Claude Code (`anthropic.claude-code`). VS Code and Antigravity IDE also use ESLint (`dbaeumer.vscode-eslint`). Cursor also uses Code Spell Checker (`streetsidesoftware.code-spell-checker`).
- Antigravity IDE installs extensions from [Open VSX](https://open-vsx.org), not the VS Code Marketplace.
- Herdr only reads plain JSON, so strip the comments from `herdr-settings.jsonc` before you paste it. If you don't, Herdr ignores the file and writes the reason to `~/.config/herdr-app/settings.error`. It uses Google Sans Code too.
- The session picker in `.tmux.conf` (prefix + s) needs [sesh](https://github.com/joshmedeski/sesh), fzf and zoxide, which are all in the Brewfile.
- The Option + arrow pane keys in `.tmux.conf` are written for [Ghostty](https://ghostty.org), which sends Option+Left and Option+Right as Esc+b and Esc+f. In another terminal, bind `M-Left` and `M-Right` instead of `M-b` and `M-f`.
- `.tmux.conf` loads its plugins with [TPM](https://github.com/tmux-plugins/tpm). Run `git clone https://github.com/tmux-plugins/tpm ~/.tmux/plugins/tpm`, start tmux, then press prefix + I to install them. tmux-resurrect and tmux-continuum save your sessions every 15 minutes and restore them when tmux starts.
- nvm is optional. Without it, the Node section does nothing.

## License

MIT
