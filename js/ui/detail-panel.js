/**
 * Renderiza el panel lateral de detalle de un test.
 */
import { formatDuration, moduleLabel } from '../data/normalizer.js';

let isOpen = false;

export function openDetailPanel(test) {
  const panel = document.getElementById('detail-panel');
  const body = document.getElementById('detail-body');

  body.innerHTML = buildDetail(test);
  panel.classList.remove('hidden');
  isOpen = true;

  // Close handlers
  document.getElementById('detail-close').onclick = closeDetailPanel;
  panel.querySelector('.detail-overlay').onclick = closeDetailPanel;

  const onKey = (e) => {
    if (e.key === 'Escape') { closeDetailPanel(); document.removeEventListener('keydown', onKey); }
  };
  document.addEventListener('keydown', onKey);
}

export function closeDetailPanel() {
  document.getElementById('detail-panel').classList.add('hidden');
  isOpen = false;
}

export function isDetailOpen() {
  return isOpen;
}

function buildDetail(t) {
  let html = `
    <div class="detail-header">
      <div class="detail-title">
        <span class="badge badge-${t.status}" style="margin-right:8px"><span class="badge-dot"></span>${t.status}</span>
        ${esc(t.id)}
      </div>
      <h3 style="font-size:15px;font-weight:500;margin-top:6px;color:var(--text-secondary)">${esc(t.title)}</h3>
    </div>

    <div class="detail-meta">
      ${t.cu ? `<dt>CU</dt><dd>${esc(t.cu)}</dd>` : ''}
      <dt>Módulo</dt><dd>${moduleLabel(t.module)}</dd>
      ${t.suite ? `<dt>Suite</dt><dd>${esc(t.suite)}</dd>` : ''}
      ${t.project ? `<dt>Proyecto</dt><dd>${esc(t.project)}</dd>` : ''}
      <dt>Archivo</dt><dd>${esc(t.file)}</dd>
      <dt>Duración</dt><dd>${formatDuration(t.duration)}</dd>
      <dt>Retries</dt><dd>${t.retries || 0}</dd>
    </div>
  `;

  // Tags
  if (t.tags && t.tags.length) {
    html += `
      <div class="detail-section">
        <div class="detail-section-title">Tags</div>
        <div class="detail-tags">
          ${t.tags.map((tag) => `<span class="detail-tag">${esc(tag)}</span>`).join('')}
        </div>
      </div>
    `;
  }

  // Error
  if (t.error) {
    html += `
      <div class="detail-section">
        <div class="detail-section-title">Error</div>
        <div class="detail-error">
          <div class="detail-error-msg">${esc(t.error.message)}</div>
          ${t.error.expected ? `<div class="detail-error-expected">Expected: <span>${esc(t.error.expected)}</span></div>` : ''}
          ${t.error.actual ? `<div class="detail-error-actual">Actual: <span>${esc(t.error.actual)}</span></div>` : ''}
        </div>
      </div>
    `;

    if (t.error.stack) {
      html += `
        <div class="detail-section">
          <div class="detail-section-title">Stack Trace</div>
          <pre class="detail-stack">${esc(t.error.stack)}</pre>
        </div>
      `;
    }
  }

  // Artifacts
  const artifacts = t.artifacts || {};
  const artEntries = Object.entries(artifacts).filter(([, v]) => v);
  if (artEntries.length) {
    html += `
      <div class="detail-section">
        <div class="detail-section-title">Artefactos</div>
        <ul class="detail-artifacts">
          ${artEntries.map(([key, path]) => `<li><a href="${esc(path)}" target="_blank">${esc(key)}: ${esc(path)}</a></li>`).join('')}
        </ul>
      </div>
    `;
  }

  return html;
}

function esc(s) {
  if (!s) return '—';
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}
