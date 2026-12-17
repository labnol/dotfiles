# Mac keyboard setup

Run ./build.sh in this folder after installing Apple Command Line Tools. It compiles three local helpers and runs mocked capture tests. Repeat after changing the Objective-C sources.

Open Shortcut-Studio.html locally in Chrome. It shows each shortcut on a keyboard with the icon of the app it opens. The Captures tab puts every screenshot and recording key on one keyboard. Pick an app or a set of modifiers, hold the real modifier keys to preview them, or press / to search. Mac-Keyboard-Guide.pdf is the same reference for printing, with every app's shortcuts. Run ./pdf.sh to rebuild it after changing bindings.js. Stars and practice progress stay in the browser.

bindings.js holds every shortcut. Use it as a reference for recreating settings manually, not as a Raycast import. Each row records id (i), group (g), title (t), short keycap label (l, optional), shortcut (k), alias (a), note (n), source (s), app and icon. Window rows also have a frame (w) as x, y, width and height on Magnet's 24 by 12 grid.

An icon is the name of a 128px PNG in guide/icons, an emoji, or capital initials when there is no icon. Shortcuts made only of modifier keys are written as Hold, Tap, Double-tap or Both followed by the key. Product icons belong to their owners. Most web logos come from Simple Icons.

1. Install Raycast and the apps you use. Add only the commands directory under Raycast Script Commands. If moving an existing installation, avoid registering both copies. Keep this folder structure so keys.sh can find the guide.
2. Set Caps Lock to Hyper (Control + Option + Command), tap for Escape. Assign the aliases and shortcuts from the guide in Raycast. Recreate web destinations and local folder links privately. Install Gmail, Helpdesk, X and YouTube as Chrome apps (in Chrome, Cast, save and share, then Install page as app) so their shortcuts switch to one window. Keep global shortcuts on Hyper so Control, Option and Command stay free for the app in use. The exceptions are Raycast itself (Command Space), dictation (double-tap right Command), menu bar search (Control M), Claude Quick Chat (Option Space), the screenshot keys and Gemini's own shortcuts, which are set in Gemini Settings. Todoist's Quick Add (Hyper N) and Quick Ramble (Hyper Shift N) are set in Todoist.
3. In Magnet, assign Control + Option with 1–6 for sixths, D/F/G for thirds and E/R/T for two thirds, left to right. 1–6 and 0 are custom commands; the guide draws each frame. The other window keys are Magnet's defaults. Columns 1–5 use 11/12 height. Rectangle works too if you assign the same keys.
4. Install the Todoist td CLI in /opt/homebrew/bin or /usr/local/bin and sign in separately. Check td auth status. Grant Accessibility for selection capture and screen recording for screenshots as needed. Try the note preview on a public example page and cancel before saving. Save sends the URL and available selection to Todoist.
5. Install Snagit or Shottr for their capture commands. Captures stay in Pictures/Shortcut Captures. Lens replaces the clipboard and opens Google Images for manual paste. Check the microphone state before a call.

To remove, unregister commands in Raycast before removing this folder. App settings, permissions and shortcuts are separate. Keep credentials, private Raycast exports and local caches out of Git.
