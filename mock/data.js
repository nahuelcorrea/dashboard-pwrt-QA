/**
 * Mock data genérico para el dashboard QA.
 * Datos ficticios que siguen el schema estándar del reporter.
 * Este módulo se usa cuando CONFIG.mode === 'mock'.
 */

// ─── Catálogo de tests genérico ────────────────────────────────────────────

const TESTS = [
  // smoke tests
  { id: 'S01', title: 'S01: Homepage loads successfully', module: 'smoke', tags: ['@smoke', '@critical'], file: 'tests/e2e/smoke/smoke.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › smoke.spec.ts › Smoke Tests' },
  { id: 'S02', title: 'S02: Navigation menu renders all links', module: 'smoke', tags: ['@smoke', '@critical'], file: 'tests/e2e/smoke/smoke.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › smoke.spec.ts › Smoke Tests' },
  { id: 'S03', title: 'S03: Footer is visible', module: 'smoke', tags: ['@smoke'], file: 'tests/e2e/smoke/smoke.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › smoke.spec.ts › Smoke Tests' },

  // auth tests
  { id: 'A01', title: 'A01: Login with valid credentials', module: 'auth', tags: ['@auth', '@critical'], file: 'tests/e2e/auth/login.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › login.spec.ts › Auth - Login' },
  { id: 'A02', title: 'A02: Login with invalid password shows error', module: 'auth', tags: ['@auth'], file: 'tests/e2e/auth/login.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › login.spec.ts › Auth - Login' },
  { id: 'A03', title: 'A03: Logout redirects to home', module: 'auth', tags: ['@auth'], file: 'tests/e2e/auth/login.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › login.spec.ts › Auth - Login' },
  { id: 'A04', title: 'A04: Registration with valid data', module: 'auth', tags: ['@auth', '@critical'], file: 'tests/e2e/auth/register.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › register.spec.ts › Auth - Register' },
  { id: 'A05', title: 'A05: Registration with duplicate email fails', module: 'auth', tags: ['@auth'], file: 'tests/e2e/auth/register.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › register.spec.ts › Auth - Register' },

  // search tests
  { id: 'SR01', title: 'SR01: Search returns relevant results', module: 'search', tags: ['@search', '@critical'], file: 'tests/e2e/search/search.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › search.spec.ts › Search' },
  { id: 'SR02', title: 'SR02: Empty search shows no results message', module: 'search', tags: ['@search'], file: 'tests/e2e/search/search.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › search.spec.ts › Search' },
  { id: 'SR03', title: 'SR03: Search filters work correctly', module: 'search', tags: ['@search'], file: 'tests/e2e/search/search.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › search.spec.ts › Search' },

  // checkout tests
  { id: 'CK01', title: 'CK01: Add item to cart', module: 'checkout', tags: ['@checkout', '@critical'], file: 'tests/e2e/checkout/cart.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › cart.spec.ts › Checkout - Cart' },
  { id: 'CK02', title: 'CK02: Remove item from cart', module: 'checkout', tags: ['@checkout'], file: 'tests/e2e/checkout/cart.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › cart.spec.ts › Checkout - Cart' },
  { id: 'CK03', title: 'CK03: Complete purchase flow', module: 'checkout', tags: ['@checkout', '@critical'], file: 'tests/e2e/checkout/purchase.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › purchase.spec.ts › Checkout - Purchase' },
  { id: 'CK04', title: 'CK04: Apply discount code', module: 'checkout', tags: ['@checkout'], file: 'tests/e2e/checkout/purchase.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › purchase.spec.ts › Checkout - Purchase' },

  // regression tests
  { id: 'R01', title: 'R01: Profile page loads user data', module: 'regression', tags: ['@regression'], file: 'tests/e2e/regression/profile.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › profile.spec.ts › Regression' },
  { id: 'R02', title: 'R02: Settings update persists', module: 'regression', tags: ['@regression'], file: 'tests/e2e/regression/settings.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › settings.spec.ts › Regression' },
  { id: 'R03', title: 'R03: Notifications display correctly', module: 'regression', tags: ['@regression'], file: 'tests/e2e/regression/notifications.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › notifications.spec.ts › Regression' },
  { id: 'R04', title: 'R04: Dark mode toggle works', module: 'regression', tags: ['@regression'], file: 'tests/e2e/regression/theme.spec.ts', project: 'Desktop Chrome', suite: 'Desktop Chrome › theme.spec.ts › Regression' },
];

// ─── Definición de corridas mock ───────────────────────────────────────────

const RUN_CONFIGS = [
  {
    metadata: {
      runId: 'local_2026-04-10T09-15-33',
      projectName: 'Sample App',
      branch: 'develop',
      commit: 'e4f2a8c',
      environment: 'local',
      browsers: ['Desktop Chrome'],
      os: 'win32',
      startedAt: '2026-04-10T09:15:33.000Z',
      finishedAt: '2026-04-10T09:18:52.400Z',
      triggeredBy: 'manual',
      playwrightVersion: '1.59.1',
      workers: 2,
      retries: 0,
    },
    overrides: {
      'A02': { status: 'failed', duration: 8200, error: { message: 'expect(locator).toBeVisible() — Timeout 5000ms exceeded.', expected: 'Error message visible', actual: 'Element not found', stack: 'at login.spec.ts:45:7' } },
      'CK03': { status: 'failed', duration: 12500, error: { message: 'expect(locator).toHaveURL(/success/) — URL mismatch', expected: '/checkout/success', actual: '/checkout/payment', stack: 'at purchase.spec.ts:28:5' } },
      'R03': { status: 'flaky', duration: 6800, retries: 1 },
    },
  },
  {
    metadata: {
      runId: 'local_2026-04-12T14-22-10',
      projectName: 'Sample App',
      branch: 'develop',
      commit: 'b7d1e33',
      environment: 'local',
      browsers: ['Desktop Chrome'],
      os: 'win32',
      startedAt: '2026-04-12T14:22:10.000Z',
      finishedAt: '2026-04-12T14:24:45.800Z',
      triggeredBy: 'manual',
      playwrightVersion: '1.59.1',
      workers: 2,
      retries: 0,
    },
    overrides: {
      'CK03': { status: 'failed', duration: 11800, error: { message: 'Timeout waiting for payment confirmation', expected: 'Success page', actual: 'Timeout', stack: 'at purchase.spec.ts:31:5' } },
      'R01': { status: 'flaky', duration: 7200, retries: 1 },
    },
  },
  {
    metadata: {
      runId: 'local_2026-04-14T11-08-44',
      projectName: 'Sample App',
      branch: 'main',
      commit: '9c4f7a1',
      environment: 'local',
      browsers: ['Desktop Chrome'],
      os: 'win32',
      startedAt: '2026-04-14T11:08:44.000Z',
      finishedAt: '2026-04-14T11:11:15.200Z',
      triggeredBy: 'manual',
      playwrightVersion: '1.59.1',
      workers: 2,
      retries: 0,
    },
    overrides: {
      'R04': { status: 'flaky', duration: 5600, retries: 1 },
    },
  },
];

// ─── Generador de mock data ────────────────────────────────────────────────

function randomDuration(base = 2500) {
  return Math.round(base + Math.random() * 3000);
}

function buildRun(config) {
  const tests = TESTS.map((def) => {
    const override = config.overrides[def.id];
    return {
      id: def.id,
      title: def.title,
      module: def.module,
      tags: def.tags,
      file: def.file,
      project: def.project,
      suite: def.suite,
      status: override?.status ?? 'passed',
      duration: override?.duration ?? randomDuration(),
      retries: override?.retries ?? 0,
      error: override?.error ?? null,
      artifacts: override?.status === 'failed'
        ? { screenshot: `test-results/${def.id}-failure.png`, trace: null, video: null }
        : {},
    };
  });

  const summary = {
    total: tests.length,
    passed: tests.filter((t) => t.status === 'passed').length,
    failed: tests.filter((t) => t.status === 'failed').length,
    flaky: tests.filter((t) => t.status === 'flaky').length,
    skipped: tests.filter((t) => t.status === 'skipped').length,
  };
  summary.passRate = round((summary.passed / summary.total) * 100);

  const criticalTests = tests.filter((t) => t.tags.includes('@critical'));
  const criticalPassed = criticalTests.filter((t) => t.status === 'passed' || t.status === 'flaky').length;
  summary.criticalPassRate = criticalTests.length ? round((criticalPassed / criticalTests.length) * 100) : 100;

  const start = new Date(config.metadata.startedAt);
  const end = new Date(config.metadata.finishedAt);
  summary.duration = end - start;

  return {
    metadata: config.metadata,
    summary,
    tests,
    failures: tests.filter((t) => t.status === 'failed'),
    flakes: tests.filter((t) => t.status === 'flaky'),
  };
}

function round(n) {
  return Math.round(n * 100) / 100;
}

// ─── Exports ───────────────────────────────────────────────────────────────

export function getMockRuns() {
  return RUN_CONFIGS.map(buildRun);
}

export function getMockHistory() {
  return getMockRuns().map((run) => ({
    runId: run.metadata.runId,
    timestamp: run.metadata.startedAt,
    branch: run.metadata.branch,
    commit: run.metadata.commit,
    total: run.summary.total,
    passed: run.summary.passed,
    failed: run.summary.failed,
    flaky: run.summary.flaky,
    skipped: run.summary.skipped,
    passRate: run.summary.passRate,
    duration: run.summary.duration,
  }));
}

export function getMockRunById(runId) {
  const config = RUN_CONFIGS.find((c) => c.metadata.runId === runId);
  return config ? buildRun(config) : null;
}
