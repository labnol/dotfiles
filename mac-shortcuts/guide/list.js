const normalize = (text) =>
  text
    .toLowerCase()
    .replaceAll('⌘', ' cmd ')
    .replaceAll('⇧', ' shift ')
    .replaceAll('⌥', ' option ')
    .replaceAll('⌃', ' control ')
    .replaceAll('command', 'cmd')
    .replaceAll('ctrl', 'control')
    .replace(/\balt\b/g, 'option')
    .replace(/[+\s]+/g, ' ')
    .trim();

// Ignores the order of keys, so ⌘⇧A finds ⇧⌘A
const sameKeys = (a, b) => a.split(' ').toSorted().join() === b.split(' ').toSorted().join();

const searchRows = (term) => {
  const words = term.split(' ');
  const rank = (row) => {
    if (row.a === term || sameKeys(normalize(row.k), term)) return 0;
    return normalize(row.t).includes(term) ? 1 : 2;
  };
  return BINDINGS.filter((row) => {
    const text = normalize([row.t, row.g, row.k, row.a, row.app, row.n].join(' '));
    return words.every((word) => text.includes(word));
  }).toSorted((a, b) => rank(a) - rank(b));
};

const noteFor = (row) => {
  if (row.n) return row.n;
  if (row.s === APP_REFERENCE) return `Use this in ${row.app}.`;
  return row.a ? `Or open Raycast, type ${row.a} and press Return.` : 'Works in any app.';
};

const itemHtml = (row) => {
  const starred = Store.stars.includes(row.i);
  const alias = row.a ? aliasHtml(row.a) : '';
  return [
    '<div class="item">',
    `<details data-id="${escapeHtml(row.i)}"><summary>${pictureHtml(row)}<span>${escapeHtml(row.t)}</span>${alias}${row.k ? keysHtml(row.k) : ''}</summary>`,
    `<p>${escapeHtml(noteFor(row))}</p></details>`,
    `<button class="star" data-star="${escapeHtml(row.i)}" aria-label="Star ${escapeHtml(row.t)}" aria-pressed="${starred}">${starred ? '★' : '☆'}</button>`,
    '</div>',
  ].join('');
};

const recipesHtml = () =>
  RECIPES.map(({ title, panes }) => {
    const strips = panes.map(([icon, key, width]) => `<span style="flex:${width}">${iconHtml(icon)}${kbdHtml(key)}</span>`);
    return `<figure><div class="recipe">${strips.join('')}</div><figcaption>${title}</figcaption></figure>`;
  });

const mapsHtml = () =>
  WINDOW_MAPS.map(([title, ids]) => {
    const places = ids.map(findRow).map((row) => `<span class="place${toneClass(row)}" style="${frameStyle(row.w)}">${kbdHtml(placeOf(row).key)}</span>`);
    return `<figure><div class="map">${places.join('')}</div><figcaption>${title}</figcaption></figure>`;
  });

const bodyHtml = (title, rows) => {
  if (title === SNAP) return `<div class="recipes maps">${mapsHtml().join('')}</div>`;
  if (title === ARRANGE) return `<div class="recipes">${recipesHtml().join('')}</div>`;
  return `<div class="items">${rows.map(itemHtml).join('')}</div>`;
};

const planSections = () => PLAN.map(([title, ids]) => [title, ids.map(findRow)]);

const personalSections = () => [
  ['Starred', Store.starred()],
  ['Missed in practice', Store.misses()],
];

const sectionHtml = (title, rows) =>
  [
    `<section><header><h2>${escapeHtml(title)}</h2>${TIPS[title] ? `<p>${TIPS[title]}</p>` : ''}</header><div>`,
    `${bodyHtml(title, rows)}</div></section>`,
  ].join('');

const sections = () => {
  const term = normalize($('search').value);
  if (term) return [['Search results', searchRows(term)]];
  if (view.context === CAPTURES) return captureSections();
  if (view.context === WINDOWS) return windowSections();
  const rows = rowsIn(view.context);
  const groups = [...Map.groupBy(rows, (row) => row.g)];
  if (view.context !== EVERYWHERE) return groups;
  return [
    ...planSections(),
    ...personalSections(),
    ...groups,
  ].filter(([, items]) => items.length);
};

const renderList = (groups = sections()) => {
  $('list').innerHTML = groups[0][1].length
    ? groups.map(([title, rows]) => sectionHtml(title, rows)).join('')
    : '<p class="empty">No shortcut matches. Try an app name, an action such as “tab”, or an alias.</p>';
  showNotes();
};

const sheetHtml = (title, legend, board, groups) =>
  [
    `<article><h2>${title}</h2>${legend}<div class="board">${board}</div>`,
    ...groups.map(([name, rows]) => sectionHtml(name, rows)),
    '</article>',
  ].join('');

// The Windows and Captures pages on paper. Only the Captures notes are worth the space
const renderSheet = () => {
  const hold = '<p class="legend">Hold <span class="green">Control</span> and <span class="green">Option</span>, then press a key</p>';
  $('sheet').innerHTML = [
    sheetHtml('Window management', hold, boardHtml(WINDOWS, WINDOW_LAYER), windowSections()),
    sheetHtml('Screenshots and captures', legendHtml(), boardHtml(CAPTURES, OVERLAY), captureSections()),
  ].join('');
  for (const details of $('sheet').lastElementChild.querySelectorAll('details')) details.open = true;
};

const showNotes = () => {
  const open = $('notes').getAttribute('aria-pressed') === 'true';
  for (const details of $('list').querySelectorAll('details')) details.open = open;
};
