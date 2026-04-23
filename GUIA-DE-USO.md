# Guía de Uso — Playwright QA Dashboard

Guía paso a paso para conectar **cualquier proyecto Playwright** al QA Dashboard y visualizar los resultados de ejecución.

---

## Tabla de Contenidos

1. [Requisitos Previos](#1-requisitos-previos)
2. [Estructura General](#2-estructura-general)
3. [Configuración en el Proyecto Playwright](#3-configuración-en-el-proyecto-playwright)
   - 3.1 [Crear el script colector](#31-crear-el-script-colector-collect-runjs)
   - 3.2 [Registrar el script como posttest hook](#32-registrar-el-script-como-posttest-hook)
   - 3.3 [Ejecutar los tests y generar artefactos](#33-ejecutar-los-tests-y-generar-artefactos)
4. [Configuración del Dashboard](#4-configuración-del-dashboard)
   - 4.1 [Clonar el repositorio del dashboard](#41-clonar-el-repositorio-del-dashboard)
   - 4.2 [Copiar artefactos al dashboard](#42-copiar-artefactos-al-dashboard)
   - 4.3 [Configurar `dashboard.config.json`](#43-configurar-dashboardconfigjson)
5. [Iniciar el Dashboard](#5-iniciar-el-dashboard)
6. [Contrato de Datos](#6-contrato-de-datos)
   - 6.1 [`run.json`](#61-runjson)
   - 6.2 [`runs-history.jsonl`](#62-runs-historyjsonl)
7. [Modo Mock (datos de prueba)](#7-modo-mock-datos-de-prueba)
8. [Funcionalidades del Dashboard](#8-funcionalidades-del-dashboard)
9. [Preguntas Frecuentes](#9-preguntas-frecuentes)

---

## 1. Requisitos Previos

- **Node.js** v18 o superior
- **npm** (incluido con Node.js)
- Un proyecto con **Playwright** configurado y tests funcionales
- Playwright debe generar un reporte JSON (`--reporter=json`)

---

## 2. Estructura General

El flujo de datos entre tu proyecto Playwright y el dashboard es el siguiente:

```
┌──────────────────────────┐
│  Tu Proyecto Playwright  │
│                          │
│  npx playwright test     │
│         ↓                │
│  results.json (nativo)   │
│         ↓                │
│  collect-run.js          │
│         ↓                │
│  artifacts/              │
│    ├─ runs-history.jsonl │
│    └─ {runId}/run.json   │
└──────────┬───────────────┘
           │  copiar o servir
           ↓
┌──────────────────────────┐
│  QA Dashboard            │
│                          │
│  artifacts/              │
│    ├─ runs-history.jsonl │
│    └─ {runId}/run.json   │
│                          │
│  npm start → localhost   │
└──────────────────────────┘
```

---

## 3. Configuración en el Proyecto Playwright

### 3.1 Crear el script colector (`collect-run.js`)

En la raíz de tu proyecto Playwright, creá un archivo `collect-run.js` que transforme la salida nativa de Playwright (`results.json`) al formato que consume el dashboard (`run.json` + `runs-history.jsonl`).

```js
// collect-run.js
// Script que transforma la salida JSON de Playwright al formato del QA Dashboard.
// Ejecutar después de cada corrida: node collect-run.js

const fs = require('fs');
const path = require('path');

// ─── Configuración ────────────────────────────────────────────────────────
const RESULTS_PATH = path.resolve(__dirname, 'results.json');            // salida de Playwright
const ARTIFACTS_DIR = path.resolve(__dirname, 'artifacts');              // directorio de artefactos
const HISTORY_FILE = path.join(ARTIFACTS_DIR, 'runs-history.jsonl');     // historial

// Nombre del proyecto (aparece en el header del dashboard)
const PROJECT_NAME = 'Mi Proyecto';

// ─── Leer resultados nativos de Playwright ────────────────────────────────
if (!fs.existsSync(RESULTS_PATH)) {
  console.error('❌ No se encontró results.json. Ejecutá los tests primero.');
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(RESULTS_PATH, 'utf-8'));

// ─── Generar metadata ─────────────────────────────────────────────────────
const startedAt = new Date(raw.config?.metadata?.startTime || Date.now()).toISOString();
const runId = `local_${startedAt.replace(/[:.]/g, '-').slice(0, -1)}`;

const metadata = {
  runId,
  projectName: PROJECT_NAME,
  branch: getGitBranch(),
  commit: getGitCommit(),
  environment: process.env.ENV || 'local',
  triggeredBy: process.env.CI ? 'ci' : 'manual',
  browsers: extractBrowsers(raw),
  os: process.platform,
  playwrightVersion: raw.config?.version || 'unknown',
  workers: raw.config?.workers || 0,
  retries: raw.config?.maxRetries || 0,
  startedAt,
  finishedAt: new Date().toISOString(),
};

// ─── Procesar tests ───────────────────────────────────────────────────────
const tests = [];
const suites = flattenSuites(raw.suites || []);

for (const spec of suites) {
  for (const test of spec.tests || []) {
    for (const result of test.results || [test]) {
      const status = resolveStatus(test, result);
      tests.push({
        id: test.title?.match(/^[A-Z]+\d+/)?.[0] || '',
        title: test.title || '',
        suite: spec.title || '',
        module: deriveModule(spec.file || test.location?.file || ''),
        tags: extractTags(test),
        file: spec.file || test.location?.file || '',
        project: test.projectName || spec.project || '',
        status,
        duration: result.duration || 0,
        retries: (test.results?.length || 1) - 1,
        error: status === 'failed' ? {
          message: result.error?.message || result.errors?.[0]?.message || null,
          expected: result.error?.expected || null,
          actual: result.error?.actual || null,
          stack: result.error?.stack || result.errors?.[0]?.stack || null,
        } : null,
        artifacts: {},
      });
    }
  }
}

// ─── Calcular summary ────────────────────────────────────────────────────
const total = tests.length;
const passed = tests.filter(t => t.status === 'passed').length;
const failed = tests.filter(t => t.status === 'failed').length;
const flaky = tests.filter(t => t.status === 'flaky').length;
const skipped = tests.filter(t => t.status === 'skipped').length;
const duration = tests.reduce((sum, t) => sum + t.duration, 0);

const summary = {
  total,
  passed,
  failed,
  flaky,
  skipped,
  passRate: total ? Math.round((passed / total) * 10000) / 100 : 0,
  criticalPassRate: computeCriticalPassRate(tests),
  duration,
};

// ─── Escribir run.json ───────────────────────────────────────────────────
const runDir = path.join(ARTIFACTS_DIR, runId);
fs.mkdirSync(runDir, { recursive: true });
fs.writeFileSync(path.join(runDir, 'run.json'), JSON.stringify({ metadata, summary, tests }, null, 2));

// ─── Append a runs-history.jsonl ─────────────────────────────────────────
fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
const historyLine = JSON.stringify({
  runId,
  projectName: PROJECT_NAME,
  timestamp: metadata.startedAt,
  branch: metadata.branch,
  commit: metadata.commit,
  total,
  passed,
  failed,
  flaky,
  skipped,
  passRate: summary.passRate,
  duration,
});
fs.appendFileSync(HISTORY_FILE, historyLine + '\n');

console.log(`✅ Artefactos generados en: ${runDir}`);
console.log(`   Tests: ${total} | Passed: ${passed} | Failed: ${failed} | Flaky: ${flaky}`);

// ─── Funciones auxiliares ─────────────────────────────────────────────────

function getGitBranch() {
  try {
    return require('child_process')
      .execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf-8' }).trim();
  } catch { return 'unknown'; }
}

function getGitCommit() {
  try {
    return require('child_process')
      .execSync('git rev-parse --short HEAD', { encoding: 'utf-8' }).trim();
  } catch { return 'unknown'; }
}

function extractBrowsers(raw) {
  const set = new Set();
  for (const p of raw.config?.projects || []) {
    set.add(p.name || p.use?.browserName || 'unknown');
  }
  return [...set];
}

function flattenSuites(suites, parent = '') {
  let result = [];
  for (const s of suites) {
    const title = parent ? `${parent} › ${s.title}` : s.title;
    if (s.specs?.length) {
      for (const spec of s.specs) {
        result.push({ ...spec, title, file: s.file || spec.file, project: s.project });
      }
    }
    if (s.suites?.length) {
      result = result.concat(flattenSuites(s.suites, title));
    }
  }
  return result;
}

function resolveStatus(test, result) {
  if (result.status === 'skipped') return 'skipped';
  if (test.results?.length > 1 && result.status === 'passed') return 'flaky';
  return result.status || 'passed';
}

function deriveModule(filePath) {
  // Extrae el nombre de la carpeta padre del archivo spec como módulo.
  // Ejemplo: "tests/e2e/auth/login.spec.ts" → "auth"
  const parts = filePath.replace(/\\/g, '/').split('/');
  const specIndex = parts.findIndex(p => p.includes('.spec.'));
  if (specIndex > 0) return parts[specIndex - 1];
  return parts[parts.length - 2] || 'general';
}

function extractTags(test) {
  // Playwright ≥1.42 expone tags en test.tags[]
  if (test.tags?.length) return test.tags;
  // Fallback: extraer @tags del título
  const matches = (test.title || '').match(/@[\w-]+/g);
  return matches || [];
}

function computeCriticalPassRate(tests) {
  const critical = tests.filter(t =>
    t.tags?.some(tag => ['@critical', '@prioridad-alta', '@smoke'].includes(tag))
  );
  if (!critical.length) return 100;
  const critPassed = critical.filter(t => t.status === 'passed' || t.status === 'flaky').length;
  return Math.round((critPassed / critical.length) * 10000) / 100;
}
```

> **Nota:** Ajustá la constante `PROJECT_NAME` y los tags críticos en `computeCriticalPassRate` según tu proyecto.

### 3.2 Registrar el script como posttest hook

Configurá tu `package.json` del proyecto Playwright para que el script se ejecute automáticamente después de cada corrida:

```jsonc
{
  "scripts": {
    "test": "npx playwright test --reporter=json",
    "posttest": "node collect-run.js"
  }
}
```

También necesitás configurar Playwright para que genere el archivo `results.json`. En tu `playwright.config.ts`:

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  // ... tu configuración existente ...

  reporter: [
    ['json', { outputFile: 'results.json' }],
    // Podés mantener otros reporters en paralelo:
    ['html', { open: 'never' }],
    ['list'],
  ],
});
```

### 3.3 Ejecutar los tests y generar artefactos

```bash
# Ejecutar los tests (esto genera results.json y luego ejecuta collect-run.js)
npm test
```

Después de la ejecución, tu proyecto tendrá esta estructura:

```
tu-proyecto-playwright/
├── results.json               ← salida nativa de Playwright
├── collect-run.js             ← script colector
├── artifacts/
│   ├── runs-history.jsonl     ← historial acumulado
│   └── local_2026-04-23T.../
│       └── run.json           ← datos de esta corrida
└── playwright.config.ts
```

---

## 4. Configuración del Dashboard

### 4.1 Clonar el repositorio del dashboard

```bash
git clone <url-del-repositorio-dashboard> qa-dashboard
cd qa-dashboard
```

### 4.2 Copiar artefactos al dashboard

Copiá la carpeta `artifacts/` generada en tu proyecto Playwright al directorio raíz del dashboard:

```bash
# Desde la raíz del dashboard
cp -r /ruta/a/tu-proyecto-playwright/artifacts ./artifacts
```

**En Windows (PowerShell):**

```powershell
Copy-Item -Recurse -Path "C:\ruta\a\tu-proyecto\artifacts" -Destination ".\artifacts"
```

La estructura final del dashboard debe quedar:

```
qa-dashboard/
├── index.html
├── dashboard.config.json
├── artifacts/
│   ├── runs-history.jsonl
│   ├── local_2026-04-23T10-00-00-000Z/
│   │   └── run.json
│   └── local_2026-04-23T14-30-00-000Z/
│       └── run.json
├── js/
│   └── ...
└── css/
    └── ...
```

> **Tip:** Si ambos proyectos están en la misma máquina, podés crear un **symlink** en vez de copiar:
> ```bash
> # Linux/macOS
> ln -s /ruta/a/tu-proyecto/artifacts ./artifacts
>
> # Windows (PowerShell como administrador)
> New-Item -ItemType SymbolicLink -Path ".\artifacts" -Target "C:\ruta\a\tu-proyecto\artifacts"
> ```

### 4.3 Configurar `dashboard.config.json`

Editá el archivo `dashboard.config.json` en la raíz del dashboard para personalizar la visualización:

```json
{
  "projectName": "Nombre de Tu Proyecto",
  "subtitle": "QA Dashboard",
  "moduleLabels": {
    "auth": "Autenticación",
    "checkout": "Proceso de Compra",
    "smoke": "Smoke Tests",
    "regression": "Regresión"
  },
  "criticalTag": "@critical",
  "autoRefreshMs": 0,
  "maxHistoryRuns": 20
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `projectName` | `string` | Nombre del proyecto que aparece en el header del dashboard. Si está vacío, se toma del campo `projectName` del `run.json`. |
| `subtitle` | `string` | Subtítulo debajo del nombre (por defecto: `"QA Dashboard"`). |
| `moduleLabels` | `object` | Mapa de nombre técnico de módulo → nombre legible para la UI. Si un módulo no tiene label, se auto-capitaliza. |
| `criticalTag` | `string` | Tag que identifica los tests críticos para el cálculo de Critical Pass Rate. |
| `autoRefreshMs` | `number` | Intervalo de auto-refresco en milisegundos. `0` = deshabilitado. |
| `maxHistoryRuns` | `number` | Cantidad máxima de corridas a mostrar en el gráfico histórico. |

---

## 5. Iniciar el Dashboard

```bash
cd qa-dashboard
npm start
```

Esto levanta un servidor estático en `http://localhost:5173`. Abrí esa URL en tu navegador.

El dashboard detectará automáticamente los archivos en `artifacts/` y mostrará:
- La corrida más reciente como vista principal
- El historial de corridas en el gráfico
- Todos los tests con sus estados, módulos y métricas

---

## 6. Contrato de Datos

### 6.1 `run.json`

Archivo principal que consume el dashboard. Uno por corrida, ubicado en `artifacts/{runId}/run.json`.

```json
{
  "metadata": {
    "runId": "local_2026-04-23T10-00-00-000Z",
    "projectName": "Mi Proyecto",
    "branch": "develop",
    "commit": "a1b2c3d",
    "environment": "local",
    "triggeredBy": "manual",
    "browsers": ["Desktop Chrome"],
    "os": "win32",
    "playwrightVersion": "1.59.1",
    "workers": 2,
    "retries": 0,
    "startedAt": "2026-04-23T10:00:00.000Z",
    "finishedAt": "2026-04-23T10:05:30.000Z"
  },
  "summary": {
    "total": 50,
    "passed": 45,
    "failed": 3,
    "flaky": 2,
    "skipped": 0,
    "passRate": 90.0,
    "criticalPassRate": 95.0,
    "duration": 330000
  },
  "tests": [
    {
      "id": "A01",
      "title": "A01: Login con credenciales válidas",
      "suite": "Desktop Chrome › auth/login.spec.ts › Auth - Login",
      "module": "auth",
      "tags": ["@auth", "@critical"],
      "file": "tests/e2e/auth/login.spec.ts",
      "project": "Desktop Chrome",
      "status": "passed",
      "duration": 3200,
      "retries": 0,
      "error": null,
      "artifacts": {}
    }
  ]
}
```

#### Campos de cada test

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `string` | Identificador corto del test (ej: `A01`, `CK03`). |
| `title` | `string` | Nombre completo del test. |
| `suite` | `string` | Ruta de suite completa separada por `›`. |
| `module` | `string` | Nombre del módulo al que pertenece. Usado para agrupar en "Salud por Módulo". |
| `tags` | `string[]` | Tags del test (ej: `@critical`, `@smoke`). |
| `file` | `string` | Path al archivo `.spec.ts`. |
| `project` | `string` | Proyecto Playwright (ej: `Desktop Chrome`, `Mobile Safari`). |
| `status` | `string` | Uno de: `passed`, `failed`, `flaky`, `skipped`. |
| `duration` | `number` | Duración en milisegundos. |
| `retries` | `number` | Cantidad de reintentos realizados. |
| `error` | `object\|null` | Detalle del error (`message`, `expected`, `actual`, `stack`). `null` si no falló. |
| `artifacts` | `object` | Mapa de artefactos asociados al test (screenshots, traces, videos). |

### 6.2 `runs-history.jsonl`

Archivo append-only con una línea JSON por corrida. Ubicado en `artifacts/runs-history.jsonl`.

```json
{"runId":"local_2026-04-23T10-00-00-000Z","projectName":"Mi Proyecto","timestamp":"2026-04-23T10:00:00.000Z","branch":"develop","commit":"a1b2c3d","total":50,"passed":45,"failed":3,"flaky":2,"skipped":0,"passRate":90.0,"duration":330000}
```

Este archivo se usa para el gráfico de histórico de corridas. Cada nueva ejecución agrega una línea al final.

---

## 7. Modo Mock (datos de prueba)

El dashboard incluye un modo mock con datos ficticios para probar la UI sin necesidad de artefactos reales.

Para activar el modo mock, editá `dashboard.config.json` y agregar el campo mode:

```json
{
  "mode": "mock"
}
```

> **Nota:** Por defecto, si existen archivos en `artifacts/`, el dashboard opera en modo `real`.

---

## 8. Funcionalidades del Dashboard

Una vez que el dashboard está corriendo, estas son las secciones disponibles:

### Selector de Corridas
Dropdown en el header que permite cambiar entre corridas disponibles.

### Contexto de Corrida
Muestra metadata de la corrida seleccionada: Run ID, branch, commit, entorno, browser, OS, duración, fecha.

### KPIs
Tarjetas con métricas clave:
- **Pass Rate** — porcentaje de tests pasados
- **Critical Pass Rate** — pass rate solo de tests con tag crítico
- **Failed** — cantidad de tests fallidos
- **Flaky** — cantidad de tests intermitentes
- **Duración** — tiempo total de ejecución
- **Total** — cantidad total de tests

### Histórico de Corridas
Gráfico de barras apiladas mostrando la evolución de resultados entre corridas.

### Salud por Módulo
Tarjetas por módulo con barra de progreso y desglose de estados. Hacer click en un módulo filtra la tabla de tests.

### Tabla de Tests
Tabla sorteable y filtrable que muestra todos los tests. Filtros disponibles:
- **Estado**: passed, failed, flaky, skipped
- **Módulo**: según los módulos del proyecto
- **Tag**: según los tags del proyecto
- **Proyecto**: según los proyectos Playwright configurados
- **Búsqueda**: texto libre por ID, título, CU, suite o archivo

### Panel de Detalle
Al hacer click en un test se abre un panel lateral con:
- Información completa del test
- Mensaje de error (si falló)
- Expected vs Actual
- Stack trace
- Tags
- Artefactos asociados

### Tema Dark/Light
Botón en el header para alternar entre tema oscuro y claro.

---

## 9. Preguntas Frecuentes

### ¿Puedo usar el dashboard con múltiples proyectos Playwright?
Sí. Cada proyecto genera sus propios artefactos en `artifacts/`. Podés tener múltiples instancias del dashboard o combinar artefactos de distintos proyectos en un solo directorio.

### ¿Qué pasa si no tengo el campo `id` en mis tests?
El script colector intenta extraer el ID del título del test (patrón `A01`, `CK03`, etc.). Si tus tests no siguen ese patrón, el campo `id` quedará vacío pero el dashboard seguirá funcionando.

### ¿Cómo agrego artefactos (screenshots, traces)?
Extendé el script `collect-run.js` para mapear los artefactos de Playwright al campo `artifacts` de cada test. Ejemplo:

```js
artifacts: {
  screenshot: 'artifacts/{runId}/screenshots/test-name.png',
  trace: 'artifacts/{runId}/traces/test-name.zip',
}
```

### ¿El historial se acumula entre corridas?
Sí. El archivo `runs-history.jsonl` es append-only. Cada ejecución agrega una línea nueva. Para limpiar el historial, eliminá o editá ese archivo.

### ¿Puedo servir el dashboard desde CI/CD?
Sí. Copiá los archivos del dashboard junto con los artefactos a cualquier servidor de archivos estáticos (Nginx, Apache, GitHub Pages, Netlify, etc.).

### ¿Qué versiones de Playwright son compatibles?
El script colector fue diseñado para Playwright v1.42+. Versiones anteriores pueden tener una estructura de `results.json` diferente y requerir ajustes en `flattenSuites` y `resolveStatus`.

### ¿Necesito instalar dependencias?
El dashboard no tiene dependencias de runtime. Solo necesitás `npx serve` (incluido con Node.js) para servir los archivos estáticos.
