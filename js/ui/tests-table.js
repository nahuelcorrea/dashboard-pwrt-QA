/**
 * Renderiza la tabla de tests con sorting.
 */
import { formatDuration, statusClass } from '../data/normalizer.js';

let currentSort = { col: 'id', dir: 'asc' };

export function renderTestsTable(tests, onTestClick) {
  const container = document.getElementById('tests-table-container');
  if (!tests || tests.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:32px">No hay tests que coincidan con los filtros</p>';
    return;
  }

  const sorted = sortTests(tests, currentSort);

  container.innerHTML = `
    <table class="tests-table">
      <thead>
        <tr>
          <th class="col-status" data-col="status">Estado ${arrow('status')}</th>
          <th class="col-id" data-col="id">TC ID ${arrow('id')}</th>
          <th class="col-title" data-col="title">Descripción ${arrow('title')}</th>
          <th class="col-module" data-col="module">Módulo ${arrow('module')}</th>
          <th class="col-suite" data-col="suite">Suite ${arrow('suite')}</th>
          <th class="col-duration" data-col="duration">Duración ${arrow('duration')}</th>
          <th class="col-retries" data-col="retries">Retries ${arrow('retries')}</th>
        </tr>
      </thead>
      <tbody>
        ${sorted.map((t) => `
          <tr data-test-id="${esc(t.id)}">
            <td class="col-status"><span class="badge badge-${t.status}"><span class="badge-dot"></span>${t.status}</span></td>
            <td class="col-id">${esc(t.id)}</td>
            <td class="col-title">${esc(t.title)}</td>
            <td class="col-module">${esc(t.module)}</td>
            <td class="col-suite">${esc(t.suite || t.project || '')}</td>
            <td class="col-duration">${formatDuration(t.duration)}</td>
            <td class="col-retries">${t.retries || '—'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  // Sort click
  container.querySelectorAll('thead th').forEach((th) => {
    th.addEventListener('click', () => {
      const col = th.dataset.col;
      if (currentSort.col === col) {
        currentSort.dir = currentSort.dir === 'asc' ? 'desc' : 'asc';
      } else {
        currentSort = { col, dir: 'asc' };
      }
      renderTestsTable(tests, onTestClick);
    });
  });

  // Row click
  container.querySelectorAll('tbody tr').forEach((row) => {
    row.addEventListener('click', () => {
      const id = row.dataset.testId;
      const test = tests.find((t) => t.id === id);
      if (test && onTestClick) onTestClick(test);
    });
  });
}

function sortTests(tests, { col, dir }) {
  const mult = dir === 'asc' ? 1 : -1;
  return [...tests].sort((a, b) => {
    let va = a[col], vb = b[col];
    if (col === 'status') {
      const order = { failed: 0, flaky: 1, skipped: 2, passed: 3 };
      va = order[va] ?? 4;
      vb = order[vb] ?? 4;
    }
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * mult;
    return String(va || '').localeCompare(String(vb || '')) * mult;
  });
}

function arrow(col) {
  if (currentSort.col !== col) return '';
  return currentSort.dir === 'asc' ? ' ↑' : ' ↓';
}

function esc(s) {
  if (!s) return '—';
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}
