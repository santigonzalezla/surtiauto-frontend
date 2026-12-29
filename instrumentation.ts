import * as Sentry from '@sentry/nextjs';

// Next carga esto una vez por runtime al arrancar el servidor
export async function register()
{
    if (process.env.NEXT_RUNTIME === 'nodejs') await import('./sentry.server.config');
    if (process.env.NEXT_RUNTIME === 'edge')   await import('./sentry.edge.config');
}

// Errores de las peticiones al servidor (render, route handlers, server actions)
export const onRequestError = Sentry.captureRequestError;
