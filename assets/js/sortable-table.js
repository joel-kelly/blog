// Click a column header to sort; click again to reverse. Blank cells always go last.
// Ties (e.g. books in the same tier) are ordered newest first.
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

function sortKey(cell, column) {
  const text = (cell.dataset.sort || cell.textContent).trim();
  if (column === 'title') return text.replace(/^(the|an|a)\s+/i, '');
  // S+, S, S-, A+, A, A-, B+ ...
  const tier = column === 'tier' && text.match(/^([A-Z])([+-]?)$/i);
  if (tier) {
    const letter = tier[1].toUpperCase();
    return (letter === 'S' ? '0' : letter) + { '+': 0, '': 1, '-': 2 }[tier[2]];
  }
  return text;
}

document.querySelectorAll('table.sortable').forEach((table) => {
  const body = table.tBodies[0];
  const headers = [...table.tHead.rows[0].cells];

  const dateCol = headers.findIndex((h) => /date/i.test(h.textContent));
  const dateOf = (row) => (dateCol < 0 ? '' : row.cells[dateCol].dataset.sort || '');

  headers.forEach((th, i) => {
    const column = th.textContent.trim().toLowerCase();
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = th.textContent;
    th.replaceChildren(button);

    button.addEventListener('click', () => {
      const dir = th.getAttribute('aria-sort') === 'ascending' ? -1 : 1;
      headers.forEach((h) => h.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');

      const rows = [...body.rows].map((row) => ({ row, key: sortKey(row.cells[i], column) }));
      rows.sort((a, b) => {
        const order = !a.key || !b.key
          ? !a.key - !b.key
          : dir * collator.compare(a.key, b.key);
        return order || collator.compare(dateOf(b.row), dateOf(a.row));
      });
      body.append(...rows.map((r) => r.row));
    });
  });
});
