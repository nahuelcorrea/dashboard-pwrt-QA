/**
 * Renderiza la barra de filtros y emite callbacks al cambiar.
 */
import { extractModules, extractTags, extractProjects } from '../data/normalizer.js';

let currentFilters = { status: 'all', module: 'all', tag: 'all', project: 'all', search: '' };

export function renderFilters(tests, onChange) {
  const bar = document.getElementById('filters-bar');
  const modules = extractModules(tests);
  const tags = extractTags(tests);
  const projects = extractProjects(tests);

  bar.innerHTML = `
    <select class="filter-select" id="filter-status" aria-label="Filtrar por estado">
      <option value="all">Todos los estados</option>
      <option value="passed">Passed</option>
      <option value="failed">Failed</option>
      <option value="flaky">Flaky</option>
      <option value="skipped">Skipped</option>
    </select>

    <select class="filter-select" id="filter-module" aria-label="Filtrar por módulo">
      <option value="all">Todos los módulos</option>
      ${modules.map((m) => `<option value="${m}">${m}</option>`).join('')}
    </select>

    <select class="filter-select" id="filter-tag" aria-label="Filtrar por tag">
      <option value="all">Todos los tags</option>
      ${tags.map((t) => `<option value="${t}">${t}</option>`).join('')}
    </select>

    ${projects.length > 1 ? `
    <select class="filter-select" id="filter-project" aria-label="Filtrar por proyecto">
      <option value="all">Todos los proyectos</option>
      ${projects.map((p) => `<option value="${p}">${p}</option>`).join('')}
    </select>
    ` : ''}

    <input type="text" class="filter-search" id="filter-search" placeholder="Buscar ID, título, suite…" aria-label="Buscar test">

    <span class="filter-count" id="filter-count"></span>
  `;

  // Restore current filters
  bar.querySelector('#filter-status').value = currentFilters.status;
  bar.querySelector('#filter-module').value = currentFilters.module;
  bar.querySelector('#filter-tag').value = currentFilters.tag;
  bar.querySelector('#filter-search').value = currentFilters.search;
  const projectSel = bar.querySelector('#filter-project');
  if (projectSel) projectSel.value = currentFilters.project;

  const emit = () => {
    currentFilters = {
      status: bar.querySelector('#filter-status').value,
      module: bar.querySelector('#filter-module').value,
      tag: bar.querySelector('#filter-tag').value,
      project: projectSel ? projectSel.value : 'all',
      search: bar.querySelector('#filter-search').value,
    };
    onChange(currentFilters);
  };

  bar.querySelector('#filter-status').addEventListener('change', emit);
  bar.querySelector('#filter-module').addEventListener('change', emit);
  bar.querySelector('#filter-tag').addEventListener('change', emit);
  if (projectSel) projectSel.addEventListener('change', emit);
  bar.querySelector('#filter-search').addEventListener('input', emit);
}

export function updateFilterCount(showing, total) {
  const el = document.getElementById('filter-count');
  if (el) el.textContent = `${showing} / ${total}`;
}

export function setModuleFilter(module) {
  currentFilters.module = module;
  const sel = document.getElementById('filter-module');
  if (sel) sel.value = module;
}

export function getFilters() {
  return { ...currentFilters };
}
