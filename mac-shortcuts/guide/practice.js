const ROUND_LENGTH = 10;

const MODES = {
  recall: 'Key recall: type the last key',
  match: 'Match: pick the full shortcut',
  alias: 'Raycast: type the alias',
};

let round = null;

const shuffle = (items) =>
  items
    .map((item) => [Math.random(), item])
    .toSorted(([a], [b]) => a - b)
    .map(([, item]) => item);

const decks = () => [
  ['Shown on this page', [...new Set(sections().flatMap(([, rows]) => rows))]],
  ...planSections(),
  ['Starred', BINDINGS.filter((row) => Store.stars.includes(row.i))],
  ['Missed in practice', Store.misses()],
  ['All shortcuts', BINDINGS],
  ...Map.groupBy(BINDINGS, (row) => row.g),
];

const canPractise = (row, mode) => {
  if (mode === 'alias') return row.a;
  return mode === 'recall' && gestureOf(row.k) ? false : placeOf(row); // Gestures have no letter to type
};

const candidates = () => decks()[$('deck').value][1].filter((row) => canPractise(row, $('mode').value));

const describeRound = () => {
  const { length } = candidates();
  $('start').disabled = !length;
  $('round-size').textContent = length
    ? `${Math.min(length, ROUND_LENGTH)} of ${length} shortcuts. Misses come first, then ones you have not tried.`
    : 'Nothing to practise here. Choose another set or mode.';
};

const setupPractice = () => {
  round = null;
  const options = decks().map(([name], i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${escapeHtml(name)}</option>`);
  const modes = Object.entries(MODES).map(([mode, name]) => `<option value="${mode}">${name}</option>`);
  openDialog(
    'Practise',
    [
      '<p>Answer with plain letters. Leave Caps Lock and the other modifiers alone, because real shortcuts still run on your Mac.</p>',
      `<label>Shortcuts <select id="deck">${options.join('')}</select></label>`,
      `<label>Mode <select id="mode">${modes.join('')}</select></label>`,
      '<p id="round-size"></p><button class="primary" id="start">Start</button>',
    ].join('')
  );
  $('deck').onchange = describeRound;
  $('mode').onchange = describeRound;
  $('start').onclick = () => {
    const priority = (row) => ({ true: 2, false: 0 })[Store.lastAttempt(row.i)?.ok] ?? 1;
    const age = (row) => Store.lastAttempt(row.i)?.at || 0;
    const rows = shuffle(candidates()).toSorted((a, b) => priority(a) - priority(b) || age(a) - age(b));
    startRound(rows.slice(0, ROUND_LENGTH), $('mode').value);
  };
  describeRound();
};

const startRound = (rows, mode) => {
  round = { rows, mode, index: 0, misses: [], totalMs: 0 };
  askQuestion();
};

const expectedAnswer = (row) => {
  if (round.mode === 'alias') return row.a;
  if (round.mode === 'match') return row.k;
  return row.k.split('+').pop().replaceAll(' > ', '').toLowerCase();
};

const matchHtml = (row) => {
  const others = BINDINGS.filter((other) => canPractise(other, 'match') && other.k !== row.k).map((other) => other.k);
  round.options = shuffle([row.k, ...shuffle([...new Set(others)]).slice(0, 3)]);
  const buttons = round.options.map((option, i) => `<button data-option="${i}"><small>${i + 1}</small>${keysHtml(option)}</button>`);
  return `<div class="options">${buttons.join('')}</div>`;
};

const typingHtml = (row) => {
  const held = row.k.split('+').slice(0, -1).join('+');
  const prompts = {
    alias: 'Type the Raycast alias',
    sequence: 'Type the letters in order',
    key: held ? 'Type the missing key' : 'Type the key',
  };
  const kind = round.mode === 'alias' ? 'alias' : row.k.includes(' > ') ? 'sequence' : 'key';
  return [
    `<p>${prompts[kind]}</p>${kind === 'key' && held ? keysHtml(`${held}+?`) : ''}`,
    `<form id="answer"><input id="entry" aria-label="${prompts[kind]}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="primary">Check</button></form>`,
  ].join('');
};

const askQuestion = () => {
  const row = round.rows[round.index];
  Object.assign(round, { row, done: false, startedAt: performance.now() });
  openDialog(
    `Question ${round.index + 1} of ${round.rows.length}`,
    [
      `<progress max="${round.rows.length}" value="${round.index}" aria-label="Round progress"></progress>`,
      `<div class="quiz">${pictureHtml(row)}<h3>${escapeHtml(row.t)}</h3><small>${escapeHtml(row.g)}</small>`,
      `<div id="question">${round.mode === 'match' ? matchHtml(row) : typingHtml(row)}</div>`,
      '<button id="reveal">Show answer</button></div>',
    ].join('')
  );
  $('reveal').onclick = () => gradeAnswer(null);
  if (round.mode === 'match') {
    for (const button of $('question').querySelectorAll('[data-option]')) {
      button.onclick = () => gradeAnswer(round.options[button.dataset.option]);
    }
    return;
  }
  $('answer').onsubmit = (event) => {
    event.preventDefault();
    if ($('entry').value) gradeAnswer($('entry').value);
  };
  $('entry').focus();
};

/** @param {string|null} value Typed or chosen answer. Null reveals it. */
const gradeAnswer = (value) => {
  if (!round || round.done) return;
  const { row, mode, startedAt } = round;
  const ms = Math.round(performance.now() - startedAt);
  const expected = expectedAnswer(row);
  const typed = mode === 'match' ? value : value?.trim().toLowerCase();
  const ok = typed === expected || (mode === 'recall' && (SYMBOLS[row.k.split('+').pop()] === typed || (value === ' ' && expected === 'space')));
  round.done = true;
  round.totalMs += ms;
  if (!ok) round.misses.push(row);
  Store.attempts.push({ id: row.i, at: Date.now(), ok, mode, ms, revealed: value === null });
  Store.save();
  const verdict = ok ? `Correct in ${(ms / 1000).toFixed(1)} s` : value === null ? 'Here is the answer' : 'Not quite';
  const last = round.index + 1 === round.rows.length;
  $('question').innerHTML = [
    `<p class="${ok ? 'ok' : 'bad'}">${verdict}</p>${row.k ? keysHtml(row.k) : ''}${row.a ? `<p>Alias ${aliasHtml(row.a)}</p>` : ''}`,
    `<p>${escapeHtml(row.n)}</p>`,
  ].join('');
  $('reveal').outerHTML = `<button id="next" class="primary">${last ? 'See results' : 'Next'}</button>`;
  $('next').onclick = nextQuestion;
  $('next').focus();
};

const nextQuestion = () => {
  round.index += 1;
  if (round.index < round.rows.length) return askQuestion();
  const { rows, misses, mode, totalMs } = round;
  round = null;
  openDialog(
    `${rows.length - misses.length} of ${rows.length} correct`,
    [
      `<p>${(totalMs / rows.length / 1000).toFixed(1)} seconds per question on average.</p>`,
      ...misses.map((row) => `<p class="miss">${pictureHtml(row)}${escapeHtml(row.t)} ${mode === 'alias' ? aliasHtml(row.a) : keysHtml(row.k)}</p>`),
      misses.length ? '<button class="primary" id="retry">Retry misses</button> ' : '',
      '<button id="again">New round</button>',
    ].join('')
  );
  if (misses.length) $('retry').onclick = () => startRound(misses, mode);
  $('again').onclick = setupPractice;
};

const showHistory = () => {
  const { attempts } = Store;
  const recent = attempts.slice(-8).toReversed().map(({ id, ok, ms }) => {
    const row = BINDINGS.find((binding) => binding.i === id);
    return `<p class="miss">${ok ? '✓' : '✗'} ${row ? pictureHtml(row) : ''}${escapeHtml(row?.t || id)} <small>${(ms / 1000).toFixed(1)} s</small></p>`;
  });
  openDialog(
    'Practice history',
    [
      `<p>${attempts.length} answers, ${attempts.filter(({ ok }) => ok).length} correct, ${Store.misses().length} to review.</p>`,
      ...recent,
      '<button id="export">Export history</button> <button id="clear">Clear history</button>',
    ].join('')
  );
  $('export').onclick = exportHistory;
  $('clear').onclick = () => {
    if (!confirm('Clear all practice history? Your stars are kept.')) return;
    Store.attempts = [];
    Store.save();
    showHistory();
  };
};

const exportHistory = () => {
  const { stars, attempts } = Store;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify({ stars, attempts }, null, 2)], { type: 'application/json' }));
  link.download = 'Practice-History.json';
  link.click();
};
