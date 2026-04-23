/**
 * Renderiza el contexto de la corrida seleccionada.
 */
import { formatDuration, formatTimestamp } from '../data/normalizer.js';

export function renderHeader(run) {
  const el = document.getElementById('run-context');
  if (!run) { el.innerHTML = ''; return; }

  const m = run.metadata;
  el.innerHTML = `
    <div class="run-context-grid">
      <div class="run-ctx-item">
        <span class="run-ctx-label">Run ID</span>
        <span class="run-ctx-value">${esc(m.runId)}</span>
      </div>
      <div class="run-ctx-item">
        <span class="run-ctx-label">Branch</span>
        <span class="run-ctx-value">${esc(m.branch)}</span>
      </div>
      <div class="run-ctx-item">
        <span class="run-ctx-label">Commit</span>
        <span class="run-ctx-value">${esc(m.commit)}</span>
      </div>
      <div class="run-ctx-item">
        <span class="run-ctx-label">Entorno</span>
        <span class="run-ctx-value">${esc(m.environment)}</span>
      </div>
      <div class="run-ctx-item">
        <span class="run-ctx-label">Browser</span>
        <span class="run-ctx-value">${esc(Array.isArray(m.browsers) ? m.browsers.join(', ') : (m.browser || ''))}</span>
      </div>
      <div class="run-ctx-item">
        <span class="run-ctx-label">OS</span>
        <span class="run-ctx-value">${esc(m.os)}</span>
      </div>
      <div class="run-ctx-item">
        <span class="run-ctx-label">Inicio</span>
        <span class="run-ctx-value">${formatTimestamp(m.startedAt)}</span>
      </div>
      <div class="run-ctx-item">
        <span class="run-ctx-label">Duración</span>
        <span class="run-ctx-value">${formatDuration(run.summary.duration)}</span>
      </div>
      <div class="run-ctx-item">
        <span class="run-ctx-label">Disparado por</span>
        <span class="run-ctx-value">${esc(m.triggeredBy)}</span>
      </div>
    </div>
  `;
}

function esc(s) {
  if (!s) return '—';
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}
