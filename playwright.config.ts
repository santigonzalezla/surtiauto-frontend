import {defineConfig, devices} from '@playwright/test';

// E2E contra un despliegue real (producción o preview). No levanta servidor: E2E_BASE_URL apunta al sitio.
// Corre en la CI después de cada despliegue a producción y a mano con `pnpm test:e2e`.
const BASE_URL = process.env.E2E_BASE_URL || 'https://surtiauto-frontend.vercel.app';

export default defineConfig({
    testDir:       './e2e',
    timeout:       45_000,
    expect:        {timeout: 10_000},
    retries:       process.env.CI ? 1 : 0,
    fullyParallel: true,
    reporter:      process.env.CI ? [['github'], ['html', {open: 'never'}]] : 'list',
    use: {
        baseURL:    BASE_URL,
        locale:     'es-CO',
        trace:      'retain-on-failure',
        screenshot: 'only-on-failure',
    },
    projects: [
        {name: 'escritorio', use: {...devices['Desktop Chrome']}},
        // Las pruebas de plataforma no usan navegador: basta con correrlas una vez
        {name: 'movil',      use: {...devices['Pixel 7']}, testIgnore: /platform\.spec\.ts/},
    ],
});
