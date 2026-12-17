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
    const strips = panes.map(([icon, key, sixths]) => `<span style="flex:${sixths}">${iconHtml(icon)}${kbdHtml(key)}</span>`);
    return `<figure><div class="recipe">${strips.join('')}</div><figcaption>${title}</figcaption></figure>`;
  }).join('');

const planSections = () => PLAN.map(([title, ids]) => [title, ids.map(findRow)]);

const personalSections = () => [
  ['Starred', Store.starred()],
  ['Missed in practice', Store.misses()],
];

const sectionHtml = (title, rows) =>
  [
    `<section><header><h2>${escapeHtml(title)}</h2>${TIPS[title] ? `<p>${TIPS[title]}</p>` : ''}</header><div>`,
    title === WINDOWS ? `<div class="recipes">${recipesHtml()}</div>` : '',
    `<div class="items">${rows.map(itemHtml).join('')}</div></div></section>`,
  ].join('');

const sections = () => {
  const term = normalize($('search').value);
  if (term) return [['Search results', searchRows(term)]];
  if (view.context === CAPTURES) return captureSections();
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

// The Captures page on paper, with every note open
const renderSheet = () => {
  $('sheet').innerHTML = [
    `<h2>Screenshots and captures</h2>${legendHtml()}<div class="board">${boardHtml(CAPTURES, OVERLAY)}</div>`,
    ...captureSections().map(([title, rows]) => sectionHtml(title, rows)),
  ].join('');
  for (const details of $('sheet').querySelectorAll('details')) details.open = true;
};

const showNotes = () => {
  const open = $('notes').getAttribute('aria-pressed') === 'true';
  for (const details of $('list').querySelectorAll('details')) details.open = open;
};
