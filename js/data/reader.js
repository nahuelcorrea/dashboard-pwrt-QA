/**
 * Capa de lectura de datos.
 * Abstrae el origen: mock (en memoria) o real (fetch JSON desde artifacts).
 */
import { getConfig } from '../config.js';
import { getMockRuns, getMockHistory, getMockRunById } from '../../mock/data.js';

/**
 * Lee el historial de corridas.
 * @returns {Promise<Array>} Lista de resúmenes de corridas (más reciente primero)
 */
export async function readHistory() {
  if (getConfig().mode === 'mock') {
    return getMockHistory().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  const url = `${getConfig().artifactsBaseUrl}/runs-history.jsonl`;
  const resp = await fetch(url);
  if (!resp.ok) return [];
  const text = await resp.text();
  const lines = text.trim().split('\n').filter(Boolean);
  return lines
    .map((line) => {
      try { return JSON.parse(line); } catch { return null; }
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, getConfig().maxHistoryRuns);
}

/**
 * Lee los datos completos de una corrida.
 * @param {string} runId
 * @returns {Promise<object|null>}
 */
export async function readRun(runId) {
  if (getConfig().mode === 'mock') {
    return getMockRunById(runId);
  }

  const url = `${getConfig().artifactsBaseUrl}/${runId}/run.json`;
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

/**
 * Lee todas las corridas disponibles (modo mock) o el historial (modo real).
 * @returns {Promise<Array>} Lista completa de runs (para el selector)
 */
export async function readAllRuns() {
  if (getConfig().mode === 'mock') {
    return getMockRuns().sort(
      (a, b) => new Date(b.metadata.startedAt) - new Date(a.metadata.startedAt)
    );
  }

  const history = await readHistory();
  const runs = await Promise.all(
    history.map((h) => readRun(h.runId))
  );
  return runs.filter(Boolean);
}
