const APP_REFERENCE = 'App reference'; // Rows with this source only work inside their own app

const EVERYWHERE = 'Everywhere';

const CAPTURES = 'Captures';

const WINDOWS = 'Windows'; // Both a page and the group its shortcuts belong to

const CONTEXTS = [
  { id: EVERYWHERE, icon: 'finder' },
  { id: CAPTURES, icon: 'cleanshot' },
  { id: WINDOWS, icon: '🪟' },
  { id: 'Chrome', icon: 'chrome' },
  { id: 'Vimium', icon: 'vimium' },
  { id: 'Todoist', icon: 'todoist' },
  { id: 'Development', icon: 'vscode' },
];

// Fifteen shortcuts to learn first, five a week
const PLAN = [
  ['Week 1', ['app.chrome', 'app.build', 'app.rex', 'app.term', 'application.claude']],
  ['Week 2', ['chrome.search-tabs', 'clipboard.history', 'todoist.quick-add', 'capture.save', 'gemini.speak']],
  ['Week 3', ['rect.D', 'rect.F', 'rect.G', 'gemini.share', 'gemini.mini']],
];

// The Captures page, grouped by what you want to do
const CAPTURE_TASKS = [
  ['Save or edit', ['Capture & audio.Shift+Cmd+4', 'Capture & audio.Shift+Cmd+5', 'media.snag', 'media.shot']],
  ['Record, time or scroll', ['media.rec', 'media.timer', 'media.scroll']],
  ['Search or ask', ['siri.image', 'media.lens', 'Apps.Shift+Cmd+7', 'gemini.share']],
  ['Copy text', ['Capture & audio.Shift+Cmd+O', 'media.ocr']],
];

const SNAP = 'Snap one window';
const ARRANGE = 'Arrange several windows';

const WINDOW_LAYER = 'Control+Option';

// Shortcuts drawn together on one screen. Their frames must not overlap
const WINDOW_MAPS = [
  ['Thirds', ['rect.D', 'rect.F', 'rect.G']],
  ['Fifths', ['rect.1', 'rect.2', 'rect.3', 'rect.4', 'rect.5']],
  ['Quarters', ['rect.U', 'rect.I', 'rect.J', 'rect.K']],
  ['Left two thirds', ['rect.E']],
  ['Centre two thirds', ['rect.R']],
  ['Right two thirds', ['rect.T']],
  ['Left and right halves', ['rect.Left', 'rect.Right']],
  ['Top and bottom halves', ['rect.Up', 'rect.Down']],
  ['Maximise', ['rect.Enter']],
];

// The Windows page. The first two sections are drawn as pictures
const WINDOW_TASKS = [
  [SNAP, WINDOW_MAPS.flatMap(([, ids]) => ids)],
  [ARRANGE, []],
  ['More keys', ['rect.C', 'rect.Delete', 'rect.Minus', 'rect.Equal', 'rect.O', 'rect.L', 'space.previous', 'space.next', 'rect.0']],
];

// Colours for the keys that open apps and tools. The names are tone classes in style.css
const CATEGORIES = { ai: 'AI', search: 'Search and utilities', chat: 'Messages', code: 'Code and capture' };

const OVERLAY = 'Overlay'; // Layer that shows several modifier sets on one keyboard

// The sets on the overlay. Colours are class names in style.css
const OVERLAY_SETS = [
  { layer: 'Hyper', colour: 'green', name: 'Green keys', hold: 'Hold Caps Lock', mark: '✦' },
  { layer: 'Shift+Cmd', colour: 'blue', name: 'Blue keys', hold: 'Hold Shift and Command' },
];

const GESTURES = 'Gestures'; // Layer for shortcuts made of modifier keys alone, such as "Hold fn"

const MODE = { RECALL: 'recall', MATCH: 'match', ALIAS: 'alias' };

const FRAME_GRID = { COLUMNS: 24, ROWS: 12 }; // Window frames in bindings.js use this grid

const MODIFIERS = ['Hyper', 'Control', 'Option', 'Shift', 'Cmd'];

const SYMBOLS = {
  Shift: '⇧',
  Cmd: '⌘',
  'Right Cmd': 'right ⌘',
  Caps: 'caps lock',
  Option: '⌥',
  Control: '⌃',
  Enter: 'return',
  Delete: 'delete',
  Left: '←',
  Right: '→',
  Up: '↑',
  Down: '↓',
};

// [key, width in key units, legend when it differs from the key]
const KEY_ROWS = [
  [...'`1234567890-='].map((key) => [key, 1]).concat([['Delete', 1.5, 'delete']]),
  [['Tab', 1.5, 'tab'], ...[...'QWERTYUIOP[]\\'].map((key) => [key, 1])],
  [['Caps', 1.75, 'caps lock'], ...[..."ASDFGHJKL;'"].map((key) => [key, 1]), ['Enter', 1.75, 'return']],
  [['Shift', 2.25, '⇧ shift'], ...[...'ZXCVBNM,./'].map((key) => [key, 1]), ['Shift', 2.25, '⇧ shift']],
  [
    ['fn', 1],
    ['Control', 1, '⌃ control'],
    ['Option', 1, '⌥ option'],
    ['Cmd', 1.25, '⌘ command'],
    ['Space', 5, 'space'],
    ['Right Cmd', 1.25, '⌘ command'],
    ['Option', 1, '⌥ option'],
    ['Left', 1, '←'],
    ['Up', 1, '↑'],
    ['Down', 1, '↓'],
    ['Right', 1, '→'],
  ],
];

const TIPS = {
  'Save or edit': 'Copy to paste straight away. Use Snagit for bigger edits.',
  'Record, time or scroll': '0 counts down, for menus and tooltips. ↓ scrolls down, for long pages.',
  'Search or ask': 'Siri and Lens find similar images. Gemini answers questions.',
  'Week 1': 'Use only these five until you stop thinking about them. If you reach for the Dock or ⌘Tab, go back and use the key.',
  'Week 2': 'Finding, saving and speaking.',
  'Week 3': 'Arrange windows, then ask Gemini about them.',
  Gemini: 'Select text, hold fn and say “make this shorter”. Or press Hyper ⇧ K on a ticket and ask for a reply.',
  [WINDOWS]: 'Focus a window, then hold ⌃⌥. D F G are thirds. One row up, E R T are two thirds.',
  [SNAP]: 'Focus a window, hold ⌃⌥ and press the key shown.',
  [ARRANGE]: 'Focus each app in turn and press its key.',
  Chrome: 'Hyper E finds a tab from any app. ⇧⌘A does the same inside Chrome.',
  Vimium: 'Use these outside text fields.',
  Todoist: 'Hyper N adds a task and Hyper S saves the page at once. Add Shift to say the task, or to write a note with the page.',
  'Capture & audio': 'Double-tap right ⌘ to dictate word for word. Hold fn to have Gemini tidy what you say.',
  'Web & files': 'Press ⌘ Space, type the alias, then Return.',
  Development: 'Vim keys work in Normal mode. Tap Caps Lock to leave Insert mode.',
};

// Window arrangements for the ultrawide: [icon, key held with Control + Option, relative width]
const RECIPES = [
  { title: 'Three equal windows', panes: [['chrome', 'D', 2], ['cursor', 'F', 2], ['rex', 'G', 2]] },
  { title: 'Wide editor, left', panes: [['cursor', 'E', 4], ['rex', 'G', 2]] },
  { title: 'Wide editor, right', panes: [['chrome', 'D', 2], ['cursor', 'T', 4]] },
];
