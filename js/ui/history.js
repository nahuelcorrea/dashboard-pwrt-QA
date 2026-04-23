/**
 * Renderiza el gráfico de histórico de corridas como barras SVG apiladas.
 */

export function renderHistory(history, currentRunId, onSelectRun) {
  const container = document.getElementById('history-chart');
  if (!history || history.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">Sin historial de corridas</p>';
    return;
  }

  // Ordenar cronológicamente (más antiguo a la izquierda)
  const sorted = [...history].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const maxTotal = Math.max(...sorted.map((r) => r.total));

  const barWidth = Math.min(60, Math.floor((container.clientWidth - 60) / sorted.length) - 4);
  const chartHeight = 160;
  const svgWidth = sorted.length * (barWidth + 4) + 40;

  let svg = `<svg class="history-svg" viewBox="0 0 ${svgWidth} ${chartHeight + 30}" preserveAspectRatio="xMidYMid meet">`;

  sorted.forEach((run, i) => {
    const x = 20 + i * (barWidth + 4);
    const total = run.total || 1;
    const scale = chartHeight / maxTotal;

    const passedH = (run.passed || 0) * scale;
    const flakyH = (run.flaky || 0) * scale;
    const failedH = (run.failed || 0) * scale;
    const skippedH = (run.skipped || 0) * scale;

    let y = chartHeight;
    const isActive = run.runId === currentRunId;
    const opacity = isActive ? '1' : '0.7';
    const stroke = isActive ? 'var(--accent)' : 'none';
    const strokeW = isActive ? '2' : '0';

    svg += `<g class="history-bar" data-run-id="${esc(run.runId)}" data-idx="${i}" style="opacity:${opacity}">`;

    // Passed
    y -= passedH;
    svg += `<rect x="${x}" y="${y}" width="${barWidth}" height="${passedH}" rx="2" fill="var(--color-passed)" stroke="${stroke}" stroke-width="${strokeW}"/>`;

    // Flaky
    y -= flakyH;
    if (flakyH > 0) svg += `<rect x="${x}" y="${y}" width="${barWidth}" height="${flakyH}" rx="0" fill="var(--color-flaky)"/>`;

    // Failed
    y -= failedH;
    if (failedH > 0) svg += `<rect x="${x}" y="${y}" width="${barWidth}" height="${failedH}" rx="0" fill="var(--color-failed)"/>`;

    // Skipped
    y -= skippedH;
    if (skippedH > 0) svg += `<rect x="${x}" y="${y}" width="${barWidth}" height="${skippedH}" rx="2" fill="var(--color-skipped)"/>`;

    // Pass rate label
    svg += `<text x="${x + barWidth / 2}" y="${chartHeight + 14}" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="var(--font-mono)">${run.passRate}%</text>`;

    // Date label
    const d = new Date(run.timestamp);
    const label = `${d.getDate()}/${d.getMonth() + 1}`;
    svg += `<text x="${x + barWidth / 2}" y="${chartHeight + 26}" text-anchor="middle" fill="var(--text-muted)" font-size="9">${label}</text>`;

    svg += `</g>`;
  });

  svg += `</svg>`;

  // Legend
  const legend = `
    <div class="history-legend">
      <div class="legend-item"><span class="legend-dot" style="background:var(--color-passed)"></span>Passed</div>
      <div class="legend-item"><span class="legend-dot" style="background:var(--color-flaky)"></span>Flaky</div>
      <div class="legend-item"><span class="legend-dot" style="background:var(--color-failed)"></span>Failed</div>
      <div class="legend-item"><span class="legend-dot" style="background:var(--color-skipped)"></span>Skipped</div>
    </div>
  `;

  container.innerHTML = svg + legend;

  // Click handlers
  container.querySelectorAll('.history-bar').forEach((bar) => {
    bar.addEventListener('click', () => {
      const runId = bar.dataset.runId;
      if (runId && onSelectRun) onSelectRun(runId);
    });
  });
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
