# Mac keyboard setup

Run ./build.sh in this folder after installing Apple Command Line Tools. It compiles three local helpers and runs mocked capture tests. Repeat after changing the Objective-C sources.

Open Shortcut-Studio.html locally in Chrome. It shows each shortcut on a keyboard with the icon of the app it opens. The Captures tab puts the screenshot and recording keys on one keyboard. The Windows tab shows where each key puts a window. Pick an app or a set of modifiers, hold the real modifier keys to preview them, or press / to search. Mac-Keyboard-Guide.pdf is the same reference for printing, with every app's shortcuts. Run ./pdf.sh to rebuild it after changing bindings.js. Stars and practice progress stay in the browser.

bindings.js holds every shortcut. Use it as a reference for recreating settings manually, not as a Raycast import. Each row records id (i), group (g), title (t), short keycap label (l, optional), shortcut (k), alias (a), note (n), source (s), app and icon. Window rows also have a frame (w) as x, y, width and height on a 24 by 12 grid, or the name of a drawing (d) in guide/sketches.js when the key has no fixed place. The frames for O, L and C are approximate. Rows in the same category (c) share a colour: window groups in style.css, and ai, search, chat and code, named in guide/constants.js.

An icon is the name of a 128px PNG in guide/icons, an emoji, or capital initials when there is no icon. Shortcuts made only of modifier keys are written as Hold, Tap or Double-tap followed by the key. Product icons belong to their owners. Most web logos come from Simple Icons.

1. Install Raycast and the apps you use. Add only the commands directory under Raycast Script Commands. If moving an existing installation, avoid registering both copies. Keep this folder structure so keys.sh can find the guide.
2. Set Caps Lock to Hyper (Control + Option + Command), tap for Escape. Assign the aliases and shortcuts from the guide in Raycast. Recreate web destinations and local folder links privately. Install Gmail, Helpdesk, X and YouTube as Chrome apps (in Chrome, Cast, save and share, then Install page as app) so their shortcuts switch to one window. Keep global shortcuts on Hyper so Control, Option and Command stay free for the app in use. The exceptions are Raycast itself (Command Space), dictation (double-tap right Command), menu bar search (Control M), the window keys (Control Option), the screenshot keys and Gemini's own shortcuts, which are set in Gemini Settings. Todoist's Quick Add (Hyper N) and Quick Ramble (Hyper Shift N) are set in Todoist, Claude Quick Chat (Hyper Shift J) in Claude, and Show Quick Access (Hyper 1) in 1Password.
3. Quit any other window manager. In Raycast Settings, Window Management, apply the Magnet preset. It sets the Control + Option keys for halves, quarters, thirds, left and right two thirds, maximise, larger, smaller, centre and restore. Assign Control + Option + R to Center Two Thirds, 0 to Toggle Grid Overlay, [ to Switch to Previous Space and ] to Switch to Next Space yourself. The preset puts Restore on forward delete, so record it again with the Delete key. Clear its key for Maximize Height. Set Window Gap and Screen Gap to Tiny. Keys 1–5, O and L need Raycast Pro. Run Create Command for each one, turn on Use preferred gap settings, then assign the key. O is the right upper corner and L the right lower corner. 1–5 are columns with the position set to top left:

   | Control + Option | Width | Height | X offset |
   | --- | --- | --- | --- |
   | 1 | 20% | 92% | 0% |
   | 2 | 20% | 92% | 20% |
   | 3 | 20% | 92% | 40% |
   | 4 | 20% | 92% | 60% |
   | 5 | 20% | 92% | 80% |

4. Install the Todoist td CLI in /opt/homebrew/bin or /usr/local/bin and sign in separately. Check td auth status. Grant Accessibility for selection capture and screen recording for screenshots as needed. Try the note preview on a public example page and cancel before saving. Save sends the URL and available selection to Todoist.
5. Install CleanShot X, Snagit and Shottr for the capture keys. Set every key with a CleanShot icon in CleanShot's own settings, and Shift Command 2 in Shottr's. The rest are Raycast commands, except Gemini's, and Siri's, which is built into macOS. The snag and shot commands keep their originals in Pictures/Shortcut Captures. Lens replaces the clipboard and opens Google Images for manual paste. Check the microphone state before a call.

To remove, unregister commands in Raycast before removing this folder. App settings, permissions and shortcuts are separate. Keep credentials, private Raycast exports and local caches out of Git.
