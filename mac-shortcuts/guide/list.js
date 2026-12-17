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

const searchRows = (term) => {
  const words = term.split(' ');
  const rank = (row) => {
    if (row.a === term || normalize(row.k) === term) return 0;
    return normalize(row.t).includes(term) ? 1 : 2;
  };
  return BINDINGS.filter((row) => {
    const text = normalize([row.t, row.g, row.k, row.a, row.app, row.n].join(' '));
    return words.every((word) => text.includes(word));
  }).toSorted((a, b) => rank(a) - rank(b));
};

const itemHtml = (row) => {
  const starred = Store.stars.includes(row.i);
  const alias = row.a ? aliasHtml(row.a) : '';
  return [
    '<div class="item">',
    `<details data-id="${escapeHtml(row.i)}"><summary>${pictureHtml(row)}<span>${escapeHtml(row.t)}</span>${alias}${row.k ? keysHtml(row.k) : ''}</summary>`,
    `<p>${escapeHtml(row.n || `Use this in ${row.app}.`)}</p></details>`,
    `<button class="star" data-star="${escapeHtml(row.i)}" aria-label="Star ${escapeHtml(row.t)}" aria-pressed="${starred}">${starred ? '★' : '☆'}</button>`,
    '</div>',
  ].join('');
};

const recipesHtml = () =>
  RECIPES.map(({ title, panes }) => {
    const strips = panes.map(([icon, key, sixths]) => `<span style="flex:${sixths}">${iconHtml(icon)}${kbdHtml(key)}</span>`);
    return `<figure><div class="recipe">${strips.join('')}</div><figcaption>${title}</figcaption></figure>`;
  }).join('');

// Printing skips these because every row in them also appears in its own group
const REPEATS = [...PLAN.map(([title]) => title), 'Starred', 'Missed in practice'];

const planSections = () => PLAN.map(([title, ids]) => [title, ids.map((id) => BINDINGS.find((row) => row.i === id))]);

const sectionHtml = (title, rows) =>
  [
    `<section${REPEATS.includes(title) ? ' class="repeat"' : ''}><header><h2>${escapeHtml(title)}</h2>${TIPS[title] ? `<p>${TIPS[title]}</p>` : ''}</header><div>`,
    title === 'Windows' ? `<div class="recipes">${recipesHtml()}</div>` : '',
    `<div class="items">${rows.map(itemHtml).join('')}</div></div></section>`,
  ].join('');

const sections = () => {
  const term = normalize($('search').value);
  if (term) return [['Search results', searchRows(term)]];
  const rows = rowsIn(view.context);
  const groups = [...Map.groupBy(rows, (row) => row.g)];
  if (view.context !== EVERYWHERE) return groups;
  return [
    ...planSections(),
    ['Starred', BINDINGS.filter((row) => Store.stars.includes(row.i))],
    ['Missed in practice', Store.misses()],
    ...groups,
  ].filter(([, items]) => items.length);
};

const renderList = () => {
  const groups = sections();
  $('list').innerHTML = groups[0][1].length
    ? groups.map(([title, rows]) => sectionHtml(title, rows)).join('')
    : '<p class="empty">No shortcut matches. Try an app name, an action such as “tab”, or an alias.</p>';
  showNotes();
};

const showNotes = () => {
  const open = $('notes').getAttribute('aria-pressed') === 'true';
  for (const details of $('list').querySelectorAll('details')) details.open = open;
};
