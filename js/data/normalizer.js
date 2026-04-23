/**
 * Normalización de datos de corrida.
 * Transforma run.json en estructuras listas para renderizar.
 */
import { getConfig } from '../config.js';

/**
 * Agrupa los tests por módulo y calcula métricas.
 * @param {Array} tests - Array de tests de un run
 * @returns {Object} Mapa de módulo → métricas
 */
export function computeModules(tests) {
  const groups = {};
  for (const t of tests) {
    if (!groups[t.module]) {
      groups[t.module] = { total: 0, passed: 0, failed: 0, flaky: 0, skipped: 0 };
    }
    const g = groups[t.module];
    g.total++;
    g[t.status] = (g[t.status] || 0) + 1;
  }
  for (const mod of Object.keys(groups)) {
    const g = groups[mod];
    g.passRate = g.total ? Math.round((g.passed / g.total) * 10000) / 100 : 0;
  }
  return groups;
}

/**
 * Agrupa tests por CU (si el campo existe en los datos).
 * @param {Array} tests
 * @returns {Object} Mapa de CU → array de tests
 */
export function groupByCU(tests) {
  const map = {};
  for (const t of tests) {
    const key = t.cu || t.suite || 'unknown';
    if (!map[key]) map[key] = [];
    map[key].push(t);
  }
  return map;
}

/**
 * Extrae los proyectos Playwright únicos.
 * @param {Array} tests
 * @returns {string[]}
 */
export function extractProjects(tests) {
  return [...new Set(tests.map((t) => t.project).filter(Boolean))].sort();
}

/**
 * Extrae todos los tags únicos del conjunto de tests.
 * @param {Array} tests
 * @returns {string[]}
 */
export function extractTags(tests) {
  const set = new Set();
  for (const t of tests) {
    for (const tag of t.tags || []) set.add(tag);
  }
  return [...set].sort();
}

/**
 * Extrae los módulos únicos.
 * @param {Array} tests
 * @returns {string[]}
 */
export function extractModules(tests) {
  return [...new Set(tests.map((t) => t.module))].sort();
}

/**
 * Filtra tests según criterios.
 * @param {Array} tests
 * @param {Object} filters - { status, module, tag, search }
 * @returns {Array}
 */
export function filterTests(tests, filters = {}) {
  let result = tests;

  if (filters.status && filters.status !== 'all') {
    result = result.filter((t) => t.status === filters.status);
  }

  if (filters.module && filters.module !== 'all') {
    result = result.filter((t) => t.module === filters.module);
  }

  if (filters.tag && filters.tag !== 'all') {
    result = result.filter((t) => t.tags?.includes(filters.tag));
  }

  if (filters.project && filters.project !== 'all') {
    result = result.filter((t) => t.project === filters.project);
  }

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (t) =>
        (t.id || '').toLowerCase().includes(q) ||
        (t.title || '').toLowerCase().includes(q) ||
        (t.cu || '').toLowerCase().includes(q) ||
        (t.suite || '').toLowerCase().includes(q) ||
        (t.file || '').toLowerCase().includes(q)
    );
  }

  return result;
}

/**
 * Formatea duración en ms a string legible.
 * @param {number} ms
 * @returns {string}
 */
export function formatDuration(ms) {
  if (ms == null || ms <= 0) return '—';
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const min = Math.floor(ms / 60000);
  const sec = ((ms % 60000) / 1000).toFixed(0);
  return `${min}m ${sec}s`;
}

/**
 * Formatea timestamp ISO a fecha local legible.
 * @param {string} iso
 * @returns {string}
 */
export function formatTimestamp(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('es-AR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
}

/**
 * Retorna clase CSS para status.
 * @param {string} status
 * @returns {string}
 */
export function statusClass(status) {
  const map = { passed: 'status-passed', failed: 'status-failed', flaky: 'status-flaky', skipped: 'status-skipped' };
  return map[status] || 'status-unknown';
}

/**
 * Nombre legible de módulo.
 * Usa labels de config si existen, sino auto-capitaliza.
 */
export function moduleLabel(mod) {
  const labels = getConfig().moduleLabels || {};
  if (labels[mod]) return labels[mod];
  return mod
    .split(/[-_]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
