import {loadSentryClient} from '@/lib/monitoring/sentry-client';

// Errores del navegador: Sentry se carga cuando la página ya está lista para no competir con ella
// (lib/monitoring/sentry-client.ts). Las pantallas de error lo cargan antes si lo necesitan.
const IDLE_TIMEOUT_MS = 4_000;

if (typeof window !== 'undefined')
{
    const loadWhenIdle = () => void loadSentryClient();
    if ('requestIdleCallback' in window) window.requestIdleCallback(loadWhenIdle, {timeout: IDLE_TIMEOUT_MS});
    else setTimeout(loadWhenIdle, IDLE_TIMEOUT_MS);
}
