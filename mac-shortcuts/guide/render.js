const $ = (id) => document.getElementById(id);

const findRow = (id) => BINDINGS.find((row) => row.i === id);

const escapeHtml = (text) =>
  String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** Lowercase names are files in guide/icons. Anything else is an emoji or initials. */
const iconHtml = (icon) =>
  /^[a-z0-9]+$/.test(icon)
    ? `<img class="icon" src="guide/icons/${icon}.png" alt="">`
    : `<span class="icon glyph${/^[A-Z]+$/.test(icon) ? ' initials' : ''}" aria-hidden="true">${escapeHtml(icon)}</span>`;

/** Frames are [x, y, width, height] in FRAME_GRID units. */
const frameStyle = ([x, y, width, height]) =>
  [
    `left:${(x / FRAME_GRID.COLUMNS) * 100}%`,
    `top:${(y / FRAME_GRID.ROWS) * 100}%`,
    `width:${(width / FRAME_GRID.COLUMNS) * 100}%`,
    `height:${(height / FRAME_GRID.ROWS) * 100}%`,
  ].join(';');

const TENTHS = 10; // Fifths of the grid are 4.8 wide, so compare whole tenths

/** Equal columns the frame lines up with, so a fifth is drawn on a screen split in five. */
const columnsFor = ([x, , width]) =>
  [1, 2, 3, 5].find((count) =>
    [x, width].every((value) => (Math.round(value * TENTHS) * count) % (FRAME_GRID.COLUMNS * TENTHS) === 0)
  ) ?? 1;

const toneClass = (row) => (row.c ? ` tone-${row.c}` : '');

const frameHtml = (row) => {
  const [, y, , height] = row.w;
  const half = FRAME_GRID.ROWS / 2;
  const rows = height === half && y % half === 0 ? 2 : 1;
  return [
    `<span class="screen${toneClass(row)}" style="--columns:${columnsFor(row.w)};--rows:${rows}" aria-hidden="true">`,
    `<i style="${frameStyle(row.w)}"></i></span>`,
  ].join('');
};

const sketchHtml = (name) => `<span class="screen" aria-hidden="true"><svg viewBox="0 0 48 18">${SKETCHES[name]}</svg></span>`;

const pictureHtml = (row) => {
  if (row.w) return frameHtml(row);
  return row.d ? sketchHtml(row.d) : iconHtml(row.icon);
};

const kbdHtml = (key) =>
  `<kbd${key === 'Hyper' ? ' class="hyper"' : ''} title="${escapeHtml(key)}">${escapeHtml(SYMBOLS[key] || key)}</kbd>`;

/** Splits "Double-tap Option" into [gesture, key]. Returns null for ordinary shortcuts. */
const gestureOf = (shortcut) => shortcut.match(/^(Hold|Tap|Double-tap|Both) (.+)$/)?.slice(1) ?? null;

const keysHtml = (shortcut) => {
  const gesture = gestureOf(shortcut);
  if (gesture) return `<span class="keys"><small>${gesture[0].toLowerCase()}</small>${kbdHtml(gesture[1])}</span>`;
  const steps = shortcut.split(' > ').map((step) => step.split('+').map(kbdHtml).join(''));
  return `<span class="keys">${steps.join('<small>then</small>')}</span>`;
};

const aliasHtml = (alias) => `<code>${escapeHtml(alias)}</code>`;

const openDialog = (title, html) => {
  $('dialog-title').textContent = title;
  $('dialog-body').innerHTML = html;
  if (!$('dialog').open) $('dialog').showModal();
};
