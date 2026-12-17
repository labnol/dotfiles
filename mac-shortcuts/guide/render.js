const $ = (id) => document.getElementById(id);

const escapeHtml = (text) =>
  String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** Lowercase names are files in guide/icons. Anything else is an emoji or initials. */
const iconHtml = (icon) =>
  /^[a-z0-9]+$/.test(icon)
    ? `<img class="icon" src="guide/icons/${icon}.png" alt="">`
    : `<span class="icon glyph${/^[A-Z]+$/.test(icon) ? ' initials' : ''}" aria-hidden="true">${escapeHtml(icon)}</span>`;

/** Frames are [x, y, width, height] on Magnet's 24 by 12 grid. */
const frameHtml = ([x, y, width, height]) => {
  const style = [
    `left:${(x / 24) * 100}%`,
    `top:${(y / 12) * 100}%`,
    `width:${(width / 24) * 100}%`,
    `height:${(height / 12) * 100}%`,
  ].join(';');
  return `<span class="screen" aria-hidden="true"><i style="${style}"></i></span>`;
};

const pictureHtml = (row) => (row.w ? frameHtml(row.w) : iconHtml(row.icon));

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
