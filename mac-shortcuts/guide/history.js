const RECENT_ANSWERS = 8;

const showHistory = () => {
  const { attempts } = Store;
  const recent = attempts.slice(-RECENT_ANSWERS).toReversed().map(({ id, ok, ms }) => {
    const row = findRow(id);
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
