const heldLayer = ({ ctrlKey, altKey, metaKey, shiftKey }) => {
  const hyper = ctrlKey && altKey && metaKey;
  const held = {
    Hyper: hyper,
    Control: ctrlKey && !hyper,
    Option: altKey && !hyper,
    Shift: shiftKey,
    Cmd: metaKey && !hyper,
  };
  return MODIFIERS.filter((modifier) => held[modifier]).join('+');
};

$('dock').onclick = ({ target }) => {
  const button = target.closest('button');
  if (!button) return;
  $('search').value = '';
  selectContext(button.dataset.context);
  renderList();
};

$('layers').onclick = ({ target }) => {
  const button = target.closest('button');
  if (button) selectLayer(button.dataset.layer);
};

$('board').onclick = ({ target }) => {
  const key = target.closest('button');
  if (!key) return;
  selectRow(findRow(key.dataset.id));
  $('board').querySelector('.chosen').focus(); // The board was redrawn, so put focus back
};

$('list').onclick = ({ target }) => {
  const star = target.closest('[data-star]');
  if (star) {
    Store.toggleStar(star.dataset.star);
    renderList();
    $('list').querySelector(`[data-star="${CSS.escape(star.dataset.star)}"]`).focus();
    return;
  }
  const summary = target.closest('summary');
  if (summary) selectRow(findRow(summary.parentElement.dataset.id));
};

$('search').oninput = () => {
  if (!$('search').value) selectContext(EVERYWHERE); // Or the last match's app would stay selected
  renderList();
  const [[, [first]]] = sections();
  if ($('search').value && first) selectRow(first);
};

$('notes').onclick = () => {
  const show = $('notes').getAttribute('aria-pressed') !== 'true';
  $('notes').setAttribute('aria-pressed', show);
  $('notes').textContent = show ? 'Hide all notes' : 'Show all notes';
  showNotes();
};

$('print').onclick = () => print();
$('practise').onclick = setupPractice;
$('history').onclick = showHistory;

$('dialog').onclose = () => {
  round = null;
  renderList();
};

document.addEventListener('keydown', (event) => {
  if ($('dialog').open) {
    const modified = event.metaKey || event.ctrlKey || event.altKey || event.repeat;
    if (round?.mode === MODE.MATCH && !round.done && !modified && /^[1-4]$/.test(event.key)) gradeAnswer(round.options[event.key - 1]);
    return;
  }
  const layer = heldLayer(event);
  // Shift alone is ordinary typing, so it would make the keyboard flicker
  if (layer && layer !== 'Shift') return holdLayer(layer);
  if (event.key !== '/' || event.target === $('search')) return;
  event.preventDefault();
  $('search').focus();
  $('search').select();
});

document.addEventListener('keyup', (event) => {
  if (view.held) holdLayer(heldLayer(event));
});

// The shortcut may have switched apps, so keyup never arrives
window.addEventListener('blur', () => {
  if (view.held) holdLayer('');
});

// Paper has no tabs, so print every app's shortcuts, then the Captures page
window.addEventListener('beforeprint', () => {
  renderList([...Map.groupBy(BINDINGS, (row) => row.g)]);
  $('sheet').innerHTML = [
    `<h2>Screenshots and captures</h2>${OVERLAY_LEGEND}<div class="board">${boardHtml(CAPTURES, OVERLAY)}</div>`,
    ...captureSections().map(([title, rows]) => sectionHtml(title, rows)),
  ].join('');
  for (const details of $('sheet').querySelectorAll('details')) details.open = true;
});

window.addEventListener('afterprint', () => {
  renderList();
  $('sheet').innerHTML = '';
});

Store.load();
selectContext(EVERYWHERE);
renderList();
