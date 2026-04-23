/**
 * QA Dashboard — Main orchestration.
 * Carga datos, renderiza UI, conecta eventos.
 */
import { loadConfig, getConfig } from './config.js';
import { readHistory, readAllRuns } from './data/reader.js';
import { filterTests } from './data/normalizer.js';

import { renderHeader } from './ui/header.js';
import { renderKpis } from './ui/kpis.js';
import { renderHistory } from './ui/history.js';
import { renderModules } from './ui/modules.js';
import { renderTestsTable } from './ui/tests-table.js';
import { openDetailPanel } from './ui/detail-panel.js';
import { renderFilters, updateFilterCount, setModuleFilter, getFilters } from './ui/filters.js';

// ─── State ────────────────────────────────────────────────────────────────
let allRuns = [];
let history = [];
let currentRun = null;

// ─── Init ─────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', init);

async function init() {
  showLoading(true);

  try {
    const config = await loadConfig();

    [allRuns, history] = await Promise.all([readAllRuns(), readHistory()]);

    if (!allRuns.length) {
      showLoading(false);
      showEmpty(true);
      return;
    }

    // Resolve projectName from data if not set in config
    if (!config.projectName && allRuns[0]?.metadata?.projectName) {
      config.projectName = allRuns[0].metadata.projectName;
    }

    // Set dynamic branding
    applyBranding(config);

    populateRunSelector(allRuns);
    currentRun = allRuns[0]; // Más reciente
    renderAll();
  } catch (err) {
    console.error('Error cargando datos:', err);
    showLoading(false);
    showEmpty(true);
  }

  setupThemeToggle();
  showLoading(false);
}

// ─── Branding ─────────────────────────────────────────────────────────────
function applyBranding(config) {
  const name = config.projectName || '';
  const sub = config.subtitle || 'QA Dashboard';

  document.title = name ? `${name} — ${sub}` : sub;

  const h1 = document.getElementById('brand-title');
  if (h1) {
    h1.innerHTML = name
      ? `${esc(name)} <span class="header-subtitle">${esc(sub)}</span>`
      : `${esc(sub)}`;
  }
}

function esc(s) {
  if (!s) return '';
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

// ─── Render all sections ──────────────────────────────────────────────────
function renderAll() {
  if (!currentRun) return;
  showEmpty(false);

  renderHeader(currentRun);
  renderKpis(currentRun.summary);
  renderHistory(history, currentRun.metadata.runId, selectRun);
  renderModules(currentRun.tests, onModuleClick);
  renderFilters(currentRun.tests, onFilterChange);
  applyFiltersAndRender();
}

// ─── Filter & render tests ────────────────────────────────────────────────
function applyFiltersAndRender() {
  const filters = getFilters();
  const filtered = filterTests(currentRun.tests, filters);
  updateFilterCount(filtered.length, currentRun.tests.length);
  renderTestsTable(filtered, openDetailPanel);
}

function onFilterChange() {
  applyFiltersAndRender();
}

function onModuleClick(module) {
  setModuleFilter(module);
  onFilterChange();
  // Scroll a la tabla
  document.getElementById('tests-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── Run selector ─────────────────────────────────────────────────────────
function populateRunSelector(runs) {
  const sel = document.getElementById('run-selector');
  sel.innerHTML = runs.map((r) => {
    const d = new Date(r.metadata.startedAt);
    const label = `${d.toLocaleDateString('es-AR')} ${d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })} — ${r.metadata.branch} (${r.summary.passRate}%)`;
    return `<option value="${r.metadata.runId}">${label}</option>`;
  }).join('');

  sel.addEventListener('change', () => selectRun(sel.value));
}

function selectRun(runId) {
  const run = allRuns.find((r) => r.metadata.runId === runId);
  if (!run) return;
  currentRun = run;

  // Update selector
  document.getElementById('run-selector').value = runId;

  renderAll();
}

// ─── Theme toggle ─────────────────────────────────────────────────────────
function setupThemeToggle() {
  const btn = document.getElementById('btn-theme');
  const html = document.documentElement;
  const moonIcon = document.getElementById('icon-moon');
  const sunIcon = document.getElementById('icon-sun');

  // Load saved preference
  const saved = localStorage.getItem('qa-dashboard-theme');
  if (saved) {
    html.dataset.theme = saved;
    updateIcons();
  }

  btn.addEventListener('click', () => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    html.dataset.theme = next;
    localStorage.setItem('qa-dashboard-theme', next);
    updateIcons();
  });

  function updateIcons() {
    const isDark = html.dataset.theme === 'dark';
    moonIcon.classList.toggle('hidden', !isDark);
    sunIcon.classList.toggle('hidden', isDark);
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────
function showLoading(show) {
  document.getElementById('loading').classList.toggle('hidden', !show);
  document.getElementById('main-content').classList.toggle('hidden', show);
}

function showEmpty(show) {
  document.getElementById('empty-state').classList.toggle('hidden', !show);
  document.getElementById('main-content').classList.toggle('hidden', show);
}
