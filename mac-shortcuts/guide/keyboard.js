const BOARD_KEYS = new Set(KEY_ROWS.flat().map(([key]) => key));

const view = { context: EVERYWHERE, layer: 'Hyper', selected: null, held: null };

const contextOf = (row) => (row.s === APP_REFERENCE ? row.g : EVERYWHERE);

const rowsIn = (context) => BINDINGS.filter((row) => contextOf(row) === context);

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

const layersIn = (context) => [
  ...Map.groupBy(
    rowsIn(context).filter(placeOf),
    (row) => placeOf(row).layer
  ),
];

const layerName = (layer) => {
  if (!layer) return 'No modifier';
  if (layer.endsWith(' >')) return `${layer.slice(0, -2)} then`;
  return layer.split('+').map((key) => SYMBOLS[key] || key).join(' ');
};

const litKeys = (layer) => {
  if (layer.endsWith(' >')) return [layer.slice(0, -2)];
  return layer.split('+').flatMap((key) => ({ Hyper: 'Caps', Cmd: ['Cmd', 'Right Cmd'] })[key] || key);
};

const keyHtml = ([key, width, legend = key], rows, lit) => {
  const row = rows.get(key);
  const classes = ['key', lit.includes(key) && 'lit', legend !== key && 'wide', row && row === view.selected && 'chosen'];
  const attributes = `class="${classes.filter(Boolean).join(' ')}" style="--u:${width}"`;
  const hint = key === 'Caps' && !row ? '<small>Hold for Hyper, tap for Escape</small>' : '';
  const label = `<b>${escapeHtml(row ? SYMBOLS[key] || legend : legend)}</b>${hint}`;
  if (!row) return `<div ${attributes}>${label}</div>`;
  const gesture = gestureOf(row.k);
  const name = row.l || row.t.replace(/^(Switch to|Open|Go to) /, '');
  return [
    `<button ${attributes} data-id="${escapeHtml(row.i)}" aria-label="${escapeHtml(`${legend}: ${row.t}`)}">`,
    `${label}${pictureHtml(row)}<span>${gesture ? `<em>${gesture[0]}</em>` : ''}${escapeHtml(name)}</span></button>`,
  ].join('');
};

const renderDock = () => {
  $('dock').innerHTML = CONTEXTS.map(
    ({ id, icon }) =>
      `<button data-context="${id}" aria-pressed="${id === view.context}">${iconHtml(icon)}<span>${id}</span></button>`
  ).join('');
};

const renderBoard = () => {
  const { context, layer } = view.held || view;
  const layers = layersIn(context);
  const rows = new Map(layers.find(([name]) => name === layer)[1].map((row) => [placeOf(row).key, row]));
  const lit = litKeys(layer);
  $('layers').innerHTML = layers
    .map(
      ([name, { length }]) =>
        `<button data-layer="${escapeHtml(name)}" aria-pressed="${name === layer}">${escapeHtml(layerName(name))} <small>${length}</small></button>`
    )
    .join('');
  $('board').innerHTML = KEY_ROWS.map(
    (keys) => `<div class="keyrow">${keys.map((key) => keyHtml(key, rows, lit)).join('')}</div>`
  ).join('');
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

/** Show a row on the keyboard, switching app and layer if it lives elsewhere. */
const selectRow = (row) => {
  view.selected = row;
  view.context = contextOf(row);
  view.layer = placeOf(row)?.layer ?? layersIn(view.context)[0][0];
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

/** Preview the layer for physically held keys. Global shortcuts apply when the app has no such layer. */
const holdLayer = (layer) => {
  const context = [view.context, EVERYWHERE].find((id) => layersIn(id).some(([name]) => name === layer));
  view.held = layer && context ? { context, layer } : null;
  renderBoard();
};
