/**
 * Renderiza las tarjetas KPI principales.
 */
import { formatDuration } from '../data/normalizer.js';
import { getConfig } from '../config.js';

export function renderKpis(summary) {
  const el = document.getElementById('kpis');
  if (!summary) { el.innerHTML = ''; return; }

  const config = getConfig();

  const cards = [
    { label: 'Pass Rate', value: `${summary.passRate}%`, cls: summary.passRate >= 90 ? 'passed' : summary.passRate >= 70 ? 'flaky' : 'failed', sub: `${summary.passed} de ${summary.total} tests` },
    ...(config.criticalTag ? [{
      label: 'Critical Pass Rate',
      value: `${summary.criticalPassRate}%`,
      cls: summary.criticalPassRate >= 95 ? 'passed' : summary.criticalPassRate >= 80 ? 'flaky' : 'failed',
      sub: `Tests ${config.criticalTag}`
    }] : []),
    { label: 'Failed', value: summary.failed, cls: summary.failed === 0 ? 'passed' : 'failed', sub: summary.failed === 0 ? 'Sin fallos' : `${summary.failed} test${summary.failed > 1 ? 's' : ''} fallido${summary.failed > 1 ? 's' : ''}` },
    { label: 'Flaky', value: summary.flaky, cls: summary.flaky === 0 ? 'passed' : 'flaky', sub: summary.flaky === 0 ? 'Sin flaky' : 'Inestables' },
    { label: 'Duración', value: formatDuration(summary.duration), cls: 'neutral', sub: `${summary.total} tests ejecutados` },
    { label: 'Total Tests', value: summary.total, cls: 'neutral', sub: `Skipped: ${summary.skipped || 0}` },
  ];

  el.innerHTML = `
    <div class="kpi-grid">
      ${cards.map((c) => `
        <div class="kpi-card">
          <span class="kpi-label">${c.label}</span>
          <span class="kpi-value ${c.cls}">${c.value}</span>
          <span class="kpi-sub">${c.sub}</span>
        </div>
      `).join('')}
    </div>
  `;
}
