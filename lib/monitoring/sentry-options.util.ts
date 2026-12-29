import type {ErrorEvent} from '@sentry/nextjs';

// ─── OPCIONES COMPARTIDAS DE SENTRY (navegador, servidor y edge) ───────────────
// Sin DSN (local) Sentry queda apagado. Sentry no guarda IPs ni cookies (sendDefaultPii en false).

export const SENTRY_DSN         = process.env.NEXT_PUBLIC_SENTRY_DSN || '';
export const SENTRY_ENVIRONMENT = process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.NODE_ENV || 'development';

// Parámetros que nunca deben salir en una URL reportada (el enlace de invitación lleva el token)
const SENSITIVE_PARAMS = ['token', 'code', 'email'];

export const scrubSensitiveUrl = (url: string): string =>
    SENSITIVE_PARAMS.reduce(
        (cleanUrl, paramName) => cleanUrl.replace(new RegExp(`([?&]${paramName}=)[^&#]*`, 'gi'), '$1[oculto]'),
        url,
    );

// Ruido que no es un error de la tienda: extensiones del navegador, avisos benignos y red caída
export const IGNORED_ERRORS = [
    'ResizeObserver loop limit exceeded',
    'ResizeObserver loop completed with undelivered notifications',
    'Non-Error promise rejection captured',
    /Failed to fetch/,
    /Load failed/,
    /NetworkError when attempting to fetch resource/,
];

export const DENIED_SCRIPT_URLS = [/^chrome-extension:\/\//i, /^moz-extension:\/\//i, /^safari-web-extension:\/\//i];

// Limpia la URL del evento y de las migas de pan antes de enviarlo
export const scrubEvent = <SentryEvent extends Pick<ErrorEvent, 'request' | 'breadcrumbs'>>(sentryEvent: SentryEvent): SentryEvent =>
{
    if (sentryEvent.request?.url) sentryEvent.request.url = scrubSensitiveUrl(sentryEvent.request.url);
    sentryEvent.breadcrumbs?.forEach(breadcrumb =>
    {
        if (typeof breadcrumb.data?.url  === 'string') breadcrumb.data.url  = scrubSensitiveUrl(breadcrumb.data.url);
        if (typeof breadcrumb.data?.to   === 'string') breadcrumb.data.to   = scrubSensitiveUrl(breadcrumb.data.to);
        if (typeof breadcrumb.data?.from === 'string') breadcrumb.data.from = scrubSensitiveUrl(breadcrumb.data.from);
    });
    return sentryEvent;
};

export const SHARED_SENTRY_OPTIONS = {
    dsn:                     SENTRY_DSN || undefined,
    enabled:                 Boolean(SENTRY_DSN),
    environment:             SENTRY_ENVIRONMENT,
    sendDefaultPii:          false,
    tracesSampleRate:        0.1,
    // La API tiene CORS con headers explícitos: sentry-trace y baggage la romperían. Las trazas no cruzan al backend.
    tracePropagationTargets: [] as string[],
    ignoreErrors:            IGNORED_ERRORS,
};
