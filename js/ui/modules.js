/**
 * Renderiza las tarjetas de salud por módulo.
 */
import { computeModules, moduleLabel } from '../data/normalizer.js';

export function renderModules(tests, onModuleClick) {
  const container = document.getElementById('modules-grid');
  if (!tests || tests.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted)">Sin datos de módulos</p>';
    return;
  }

  const modules = computeModules(tests);
  const entries = Object.entries(modules).sort((a, b) => a[0].localeCompare(b[0]));

  container.innerHTML = entries.map(([mod, m]) => {
    const pP = m.total ? (m.passed / m.total * 100).toFixed(0) : 0;
    const pFa = m.total ? (m.failed / m.total * 100).toFixed(0) : 0;
    const pFl = m.total ? (m.flaky / m.total * 100).toFixed(0) : 0;
    const pS = m.total ? (m.skipped / m.total * 100).toFixed(0) : 0;

    return `
      <div class="module-card" data-module="${esc(mod)}">
        <div class="module-name">${moduleLabel(mod)}</div>
        <div class="module-bar">
          <div class="module-bar-segment module-bar-passed" style="width:${pP}%"></div>
          <div class="module-bar-segment module-bar-flaky" style="width:${pFl}%"></div>
          <div class="module-bar-segment module-bar-failed" style="width:${pFa}%"></div>
          <div class="module-bar-segment module-bar-skipped" style="width:${pS}%"></div>
        </div>
        <div class="module-stats">
          <span class="module-stat"><span class="dot" style="background:var(--color-passed)"></span>${m.passed} passed</span>
          ${m.failed ? `<span class="module-stat"><span class="dot" style="background:var(--color-failed)"></span>${m.failed} failed</span>` : ''}
          ${m.flaky ? `<span class="module-stat"><span class="dot" style="background:var(--color-flaky)"></span>${m.flaky} flaky</span>` : ''}
          ${m.skipped ? `<span class="module-stat"><span class="dot" style="background:var(--color-skipped)"></span>${m.skipped} skipped</span>` : ''}
          <span class="module-stat" style="margin-left:auto;font-weight:600">${m.passRate}%</span>
        </div>
      </div>
    `;
  }).join('');

  // Click handler — filtra la tabla por módulo
  container.querySelectorAll('.module-card').forEach((card) => {
    card.addEventListener('click', () => {
      const mod = card.dataset.module;
      if (onModuleClick) onModuleClick(mod);
    });
  });
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
