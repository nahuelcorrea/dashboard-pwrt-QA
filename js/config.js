/**
 * Configuración del dashboard.
 * Carga dashboard.config.json y mergea con defaults.
 */
const DEFAULTS = {
  mode: 'real',
  artifactsBaseUrl: '/artifacts',
  projectName: '',
  subtitle: 'QA Dashboard',
  moduleLabels: {},
  criticalTag: '',
  autoRefreshMs: 0,
  maxHistoryRuns: 20,
};

let _config = null;

export async function loadConfig() {
  if (_config) return _config;
  try {
    const resp = await fetch('/dashboard.config.json');
    const json = resp.ok ? await resp.json() : {};
    _config = { ...DEFAULTS, ...json };
  } catch {
    _config = { ...DEFAULTS };
  }
  return _config;
}

export function getConfig() {
  if (!_config) throw new Error('Config not loaded. Call loadConfig() first.');
  return _config;
}

/** Backward-compatible alias for code that imports CONFIG directly */
export const CONFIG = new Proxy({}, {
  get(_, prop) {
    if (!_config) throw new Error('Config not loaded. Call loadConfig() first.');
    return _config[prop];
  },
});
