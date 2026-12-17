const BOARD_KEYS = new Set(KEY_ROWS.flat().map(([key]) => key));

const view = { context: EVERYWHERE, layer: 'Hyper', selected: null, held: null };

const contextOf = (row) => (row.s === APP_REFERENCE ? row.g : EVERYWHERE);

const captureSections = () => CAPTURE_TASKS.map(([title, ids]) => [title, ids.map(findRow)]);

const windowSections = () => WINDOW_TASKS.map(([title, ids]) => [title, ids.map(findRow)]);

const rowsIn = (context) => {
  if (context === CAPTURES) return captureSections().flatMap(([, rows]) => rows);
  if (context === WINDOWS) return BINDINGS.filter((row) => row.g === WINDOWS);
  return BINDINGS.filter((row) => contextOf(row) === context);
};

/** A layer is what you hold or press first: "Hyper+Shift", "G >", or "" for a bare key. */
const placeOf = (row) => {
  const gesture = gestureOf(row.k);
  if (gesture) return { key: gesture[1], layer: GESTURES };
  const steps = row.k.split(' > ');
  const held = steps.pop().split('+');
  const key = held.pop();
  if (!BOARD_KEYS.has(key)) return null;
  if (steps.length) return { key, layer: `${steps.join(' > ')} >` };
  return { key, layer: MODIFIERS.filter((modifier) => held.includes(modifier)).join('+') };
};

const layersIn = (context) => {
  const rows = rowsIn(context).filter(placeOf);
  if (context === CAPTURES) {
    // Other sets, such as Hyper with Shift, would replace a key already on the overlay
    const shown = OVERLAY_SETS.map(({ layer }) => layer);
    return [[OVERLAY, rows.filter((row) => shown.includes(placeOf(row).layer))]];
  }
  return [...Map.groupBy(rows, (row) => placeOf(row).layer)];
};

const layerName = (layer) => {
  if (!layer) return 'No modifier';
  if (layer.endsWith(' >')) return `${layer.slice(0, -2)} then`;
  return layer.split('+').map((key) => SYMBOLS[key] || key).join(' ');
};

const litKeys = (layer) => {
  if (layer === OVERLAY) return OVERLAY_SETS.flatMap((set) => litKeys(set.layer));
  if (layer.endsWith(' >')) return [layer.slice(0, -2)];
  return layer.split('+').flatMap((key) => ({ Hyper: 'Caps', Cmd: ['Cmd', 'Right Cmd'] })[key] || key);
};

const overlayColour = (key, row) =>
  OVERLAY_SETS.find(({ layer }) => (row ? placeOf(row).layer === layer : litKeys(layer).includes(key)))?.colour;

const holdHtml = (row) => `<em>${gestureOf(row.k)?.[0] || layerName(placeOf(row).layer)}</em>`;

// A short mark leaves room for the label. Sets without one show their modifiers
const overlayHoldHtml = (row) => {
  const mark = OVERLAY_SETS.find(({ layer }) => layer === placeOf(row).layer)?.mark;
  return mark ? `<em class="mark">${mark}</em>` : holdHtml(row);
};

// The overlay shows one shortcut per key, so light K for both Hyper K and Hyper Shift K
const isChosen = (row, key, layer) =>
  row === view.selected || (layer === OVERLAY && view.selected && placeOf(view.selected)?.key === key);

const keyHtml = ([key, width, legend = key], rows, layer) => {
  const row = rows.get(key);
  const lit = litKeys(layer).includes(key);
  const classes = [
    'key',
    lit && 'lit',
    legend !== key && 'wide',
    row && isChosen(row, key, layer) && 'chosen',
    layer === OVERLAY && overlayColour(key, row),
    layer !== OVERLAY && CATEGORIES[row?.c] && `tone-${row.c}`,
  ];
  const attributes = `class="${classes.filter(Boolean).join(' ')}" style="--u:${width}"`;
  const hint = key === 'Caps' && lit ? '<small>Hold for Hyper, tap for Escape</small>' : '';
  if (!row) return `<div ${attributes}><b>${escapeHtml(legend)}</b>${hint}</div>`;
  const label = `<b>${escapeHtml(SYMBOLS[key] || legend)}${layer === OVERLAY ? overlayHoldHtml(row) : ''}</b>`;
  const name = row.l || row.t.replace(/^(Switch to|Open|Go to) /, '');
  return [
    `<button ${attributes} data-id="${escapeHtml(row.i)}" aria-label="${escapeHtml(`${row.k}: ${row.t}`)}">`,
    `${label}${pictureHtml(row)}<span>${layer === GESTURES ? holdHtml(row) : ''}${escapeHtml(name)}</span></button>`,
  ].join('');
};

const renderDock = () => {
  $('dock').innerHTML = CONTEXTS.map(
    ({ id, icon }) =>
      `<button data-context="${id}" aria-pressed="${id === view.context}">${iconHtml(icon)}<span>${id}</span></button>`
  ).join('');
};

const boardHtml = (context, layer) => {
  const [, shown] = layersIn(context).find(([name]) => name === layer);
  const rows = new Map(shown.map((row) => [placeOf(row).key, row]));
  return KEY_ROWS.map(
    (keys) => `<div class="keyrow">${keys.map((key) => keyHtml(key, rows, layer)).join('')}</div>`
  ).join('');
};

const legendHtml = () => {
  const sets = OVERLAY_SETS.map(
    ({ colour, name, hold, mark = '' }) => `<span class="${colour}">${mark} ${name}</span> ${hold}`
  );
  return `<p class="legend">${sets.join(' ')} <span class="green">✦ ⇧</span> Add Shift: K shares the window, X reads a copied image</p>`;
};

/** The title is for paper, where no tab shows which keyboard this is. */
const headingHtml = (context, layer) => {
  if (layer === OVERLAY) return '';
  const [, shown] = layersIn(context).find(([name]) => name === layer);
  const badges = Object.entries(CATEGORIES)
    .filter(([category]) => shown.some((row) => row.c === category))
    .map(([category, name]) => `<span class="tone-${category}">${name}</span>`);
  if (!badges.length) return '';
  const hold = layer === 'Hyper' ? '<b>Hold <span class="green">Caps Lock</span>, then press a key</b>' : '';
  const others = shown.some((row) => !CATEGORIES[row.c]) ? '<span class="white">Everything else</span>' : '';
  return `<h2>Apps and tools</h2><p class="legend">${hold}${badges.join('')}${others}</p>`;
};

const drawBoard = (context, layer) => {
  $('heading').innerHTML = headingHtml(context, layer);
  $('board').innerHTML = boardHtml(context, layer);
};

const renderBoard = () => {
  const { context, layer } = view.held || view;
  drawBoard(context, layer);
  if (layer === OVERLAY) {
    $('layers').innerHTML = legendHtml();
    return;
  }
  $('layers').innerHTML = layersIn(context)
    .map(
      ([name, { length }]) =>
        `<button data-layer="${escapeHtml(name)}" aria-pressed="${name === layer}">${escapeHtml(layerName(name))} <small>${length}</small></button>`
    )
    .join('');
};

const renderReadout = () => {
  const row = view.selected;
  if (!row) {
    $('readout').innerHTML =
      '<p>Choose a key to see what it does. Hold real modifier keys, such as Caps Lock, and the keyboard shows that set.</p>';
    return;
  }
  const alias = row.a ? `<span>${row.k ? 'or ' : ''}${kbdHtml('Cmd')}${kbdHtml('Space')} ${aliasHtml(row.a)}</span>` : '';
  $('readout').innerHTML = `${pictureHtml(row)}<strong>${escapeHtml(row.t)}</strong>${row.k ? keysHtml(row.k) : ''}${alias}<p>${escapeHtml(row.n)}</p>`;
};

// Switches app and layer if the row is not in the current one
const selectRow = (row) => {
  view.selected = row;
  if (!rowsIn(view.context).includes(row)) view.context = contextOf(row);
  const layers = layersIn(view.context);
  view.layer = (layers.find(([, rows]) => rows.includes(row)) || layers[0])[0];
  renderDock();
  renderBoard();
  renderReadout();
};

const selectContext = (context) => {
  Object.assign(view, { context, layer: layersIn(context)[0][0], selected: null });
  renderDock();
  renderBoard();
  renderReadout();
};

const selectLayer = (layer) => {
  Object.assign(view, { layer, selected: null });
  renderBoard();
  renderReadout();
};

// Global shortcuts still work inside an app, so use them when the app has no such layer
const holdLayer = (layer) => {
  const context = [view.context, EVERYWHERE].find((id) => layersIn(id).some(([name]) => name === layer));
  view.held = layer && context ? { context, layer } : null;
  renderBoard();
};
