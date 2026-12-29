import type * as SentryModule from '@sentry/nextjs';
import {DENIED_SCRIPT_URLS, scrubEvent, SENTRY_DSN, SHARED_SENTRY_OPTIONS} from './sentry-options.util';

// ─── SENTRY EN EL NAVEGADOR, CARGADO APARTE ────────────────────────────────────
// @sentry/nextjs trae el replay completo aunque no se use (~66 KB gzip con Turbopack). Para no cargarlo con
// la página, se importa cuando el navegador queda libre o cuando hay un error que reportar.
// Lo único que importa @sentry/nextjs en el cliente es este archivo, y siempre con import().

type Sentry = typeof SentryModule;

let sentryPromise: Promise<Sentry | null> | null = null;
let isReplayAllowed = false;

const REPLAY_OPTIONS = {maskAllText: true, maskAllInputs: true, blockAllMedia: true};

const startErrorReplay = (sentry: Sentry) =>
{
    if (!sentry.getReplay()) sentry.getClient()?.addIntegration(sentry.replayIntegration(REPLAY_OPTIONS));
};

const initSentry = (sentry: Sentry): Sentry =>
{
    sentry.init({
        ...SHARED_SENTRY_OPTIONS,
        denyUrls:                 DENIED_SCRIPT_URLS,
        // Sin efecto hasta que se agrega el replay: nunca graba sesiones completas, solo las que terminan en error
        replaysSessionSampleRate: 0,
        replaysOnErrorSampleRate: 1,
        beforeSend:               scrubEvent,
        beforeSendTransaction:    scrubEvent,
        beforeBreadcrumb:         breadcrumb => (breadcrumb.category === 'console' && breadcrumb.level !== 'error' ? null : breadcrumb),
    });
    if (isReplayAllowed) startErrorReplay(sentry);
    return sentry;
};

// Carga e inicia Sentry una sola vez. Sin DSN (local) no descarga nada.
export const loadSentryClient = (): Promise<Sentry | null> =>
{
    if (!SENTRY_DSN) return Promise.resolve(null);
    sentryPromise ??= import('@sentry/nextjs').then(initSentry).catch(() => null);
    return sentryPromise;
};

// Error capturado por una pantalla de error (error.tsx): si Sentry aún no cargó, lo carga para enviarlo.
// En producción React oculta al navegador el mensaje de los errores del servidor: la referencia (digest)
// que ve el cliente queda como etiqueta para buscar el evento del servidor, que sí trae el mensaje real.
export const reportError = (error: Error & {digest?: string}) =>
    void loadSentryClient().then(sentry => sentry?.captureException(error, error.digest ? {tags: {digest: error.digest}} : undefined));

// ─── REPLAY SOLO CON CONSENTIMIENTO (lo llama el banner de cookies) ───────────
// Graba en memoria y envía solo los segundos previos a un error, con el texto y los campos ocultos.
// No fuerza la carga de Sentry: si aún no cargó, el replay arranca cuando cargue.

export const allowErrorReplay = () =>
{
    isReplayAllowed = true;
    void sentryPromise?.then(sentry => sentry && startErrorReplay(sentry));
};

export const denyErrorReplay = () =>
{
    isReplayAllowed = false;
    void sentryPromise?.then(sentry => void sentry?.getReplay()?.stop());
};
