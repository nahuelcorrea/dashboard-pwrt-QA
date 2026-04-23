# Playwright QA Dashboard

Dashboard genérico de visualización para ejecuciones de tests E2E Playwright. Compatible con **cualquier proyecto** que genere artefactos en el formato esperado.

## Vista Previa

El dashboard muestra:
- **Contexto de corrida** — Run ID, branch, commit, entorno, browser, OS, duración
- **KPIs** — Pass Rate, Critical Pass Rate, Failed, Flaky, Duración, Total
- **Histórico de corridas** — Gráfico de barras apiladas con tendencia
- **Salud por módulo** — Tarjetas con barra de progreso y métricas
- **Tabla de tests** — Sorteable, filtrable por estado/módulo/tag/proyecto/búsqueda
- **Panel de detalle** — Error, expected/actual, stack trace, tags, artefactos
- **Tema dark/light** — Toggle con CSS custom properties

## Stack Tecnológico

- **HTML + CSS + JS** vanilla (ES Modules, sin build step)
- **Temas** dark/light con CSS custom properties
- **Configuración** vía `dashboard.config.json` (sin tocar código)
- **Servidor** `npx serve` (sin dependencias de runtime)

## Estructura de Archivos

```
dashboard-pwrt-QA/
├── index.html              # Página principal
├── package.json            # Scripts npm (start, dev)
├── dashboard.config.json   # Configuración del dashboard
├── GUIA-DE-USO.md          # Guía paso a paso de integración
├── css/
│   └── styles.css          # Diseño dark/light, responsive
├── js/
│   ├── app.js              # Orquestación principal
│   ├── config.js           # Carga de configuración (dashboard.config.json)
│   ├── data/
│   │   ├── reader.js       # Abstracción lectura datos (mock/fetch)
│   │   └── normalizer.js   # Transformaciones, filtros y utilidades
│   └── ui/
│       ├── header.js       # Contexto de corrida
│       ├── kpis.js         # Tarjetas KPI
│       ├── history.js      # Gráfico SVG histórico
│       ├── modules.js      # Tarjetas salud por módulo
│       ├── tests-table.js  # Tabla sorteable de tests
│       ├── detail-panel.js # Panel lateral de detalle
│       └── filters.js      # Barra de filtros
├── mock/
│   └── data.js             # 18 tests genéricos + 4 corridas simuladas
└── artifacts/              # Artefactos reales (corridas de Playwright)
    ├── runs-history.jsonl
    └── {runId}/
        └── run.json
```

## Cómo Ejecutar

```bash
# Desde la carpeta del dashboard
npm start
# → http://localhost:5173
```

## Modos de Operación

### Real (por defecto)

Consume artefactos JSON desde `artifacts/`. Es el modo activo cuando existen archivos `run.json` y `runs-history.jsonl` en esa carpeta.

### Mock

Datos genéricos generados en memoria desde `mock/data.js` (18 tests de ejemplo en módulos smoke, auth, search, checkout y regression). Útil para probar el dashboard sin artefactos reales.

Para activar modo mock, editá `dashboard.config.json`:
```json
{
  "mode": "mock"
}
```

## Configuración

Toda la personalización se hace en `dashboard.config.json`:

```json
{
  "projectName": "Nombre del Proyecto",
  "subtitle": "QA Dashboard",
  "moduleLabels": {
    "auth": "Autenticación",
    "smoke": "Smoke Tests"
  },
  "criticalTag": "@critical",
  "autoRefreshMs": 0,
  "maxHistoryRuns": 20
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `projectName` | `string` | Nombre del proyecto en el header. Si está vacío, se toma del `run.json`. |
| `subtitle` | `string` | Subtítulo (default: `"QA Dashboard"`). |
| `moduleLabels` | `object` | Nombre técnico de módulo → nombre legible para la UI. |
| `criticalTag` | `string` | Tag que identifica tests críticos para el Critical Pass Rate. |
| `autoRefreshMs` | `number` | Intervalo de auto-refresco en ms. `0` = deshabilitado. |
| `maxHistoryRuns` | `number` | Máximo de corridas en el gráfico histórico. |

## Contrato de Datos

### `run.json` — Datos de una corrida

Ubicación: `artifacts/{runId}/run.json`

```json
{
  "metadata": {
    "runId": "local_2026-04-22T13-51-05-498Z",
    "projectName": "Mi Proyecto",
    "branch": "main",
    "commit": "5c5c26c",
    "environment": "local",
    "triggeredBy": "manual",
    "browsers": ["Desktop Chrome"],
    "os": "win32",
    "playwrightVersion": "1.59.1",
    "workers": 2,
    "retries": 0,
    "startedAt": "2026-04-22T13:51:05.498Z",
    "finishedAt": "2026-04-22T13:51:24.837Z"
  },
  "summary": {
    "total": 33,
    "passed": 33,
    "failed": 0,
    "flaky": 0,
    "skipped": 0,
    "passRate": 100,
    "criticalPassRate": 100,
    "duration": 19339
  },
  "tests": [
    {
      "id": "C03",
      "title": "C03: El botón desaparece tras revelar",
      "suite": "Desktop Chrome › critical/critical.spec.ts › Critical",
      "module": "critical",
      "tags": [],
      "file": "tests/e2e/critical/critical.spec.ts",
      "project": "Desktop Chrome",
      "status": "passed",
      "duration": 5763,
      "retries": 0,
      "error": null,
      "artifacts": {}
    }
  ]
}
```

### `runs-history.jsonl` — Historial

Ubicación: `artifacts/runs-history.jsonl` — una línea JSON por corrida (append-only):

```json
{"runId":"local_2026-04-22T13-51-05-498Z","projectName":"Mi Proyecto","timestamp":"2026-04-22T13:51:05.498Z","branch":"main","commit":"5c5c26c","total":33,"passed":33,"failed":0,"flaky":0,"skipped":0,"passRate":100,"duration":19339}
```

## Integración con tu Proyecto Playwright

Consultá la guía completa en [GUIA-DE-USO.md](GUIA-DE-USO.md), que incluye:

1. Script `collect-run.js` listo para copiar a tu proyecto
2. Configuración del reporter JSON en `playwright.config.ts`
3. Hook `posttest` para automatizar la generación de artefactos
4. Instrucciones para copiar artefactos al dashboard (o usar symlinks)
5. Personalización de `dashboard.config.json`

## Licencia

Uso interno.
