# Mac keyboard setup

Run ./build.sh in this folder after installing Apple Command Line Tools. It compiles four local helpers and runs mocked capture tests. Repeat after changing the Objective-C sources.

Open Shortcut-Studio.html locally in Chrome, or use the PDF. bindings.json is a reference for recreating settings manually, not a Raycast import. Each row records id (i), group (g), title (t), shortcut (k), alias (a), note (n), source (s) and app. Browser practice progress stays local.

1. Install Raycast and the apps you use. Add only the commands directory under Raycast Script Commands. If moving an existing installation, avoid registering both copies. Keep this folder structure so keys.sh can find the guide.
2. Set Caps Lock to Hyper (Control + Option + Command), tap for Escape. Assign the aliases and shortcuts from the guide in Raycast. Recreate web destinations and local folder links privately. Command D for dictation can override app shortcuts.
3. In Rectangle, assign Control + Option with 1–6 for sixths, D/F/G for thirds and E/R/T for two thirds, left to right. Match the display size on the new Mac. The original first sixth uses 11/12 height.
4. Install the Todoist td CLI in /opt/homebrew/bin or /usr/local/bin and sign in separately. Check td auth status. Grant Accessibility for selection capture and screen recording for screenshots as needed. Try the note preview on a public example page and cancel before saving. Save sends the URL and available selection to Todoist.
5. Install Snagit or Shottr for their capture commands. Captures stay in Pictures/Shortcut Captures. Lens replaces the clipboard and opens Google Images for manual paste. Check the microphone state before a call.

To remove, unregister commands in Raycast before removing this folder. App settings, permissions and shortcuts are separate. Keep credentials, private Raycast exports and local caches out of Git.
