// ─── CSP DE LA TIENDA Y EL PANEL ───────────────────────────────────────────────
// Sin nonce a propósito: un nonce obliga a pintar cada página en cada visita y se pierden la generación
// estática, el ISR y la caché del CDN (lo primero aquí es el SEO). Por eso script-src lleva 'unsafe-inline'
// (Next escribe el payload RSC en scripts inline). Contra XSS cuentan React, que escapa todo, y el backend,
// que limpia el HTML al guardar. El resto de la política sí es estricta: de dónde salen scripts, a dónde
// van datos, quién puede enmarcar la tienda.

export interface ContentSecurityPolicyOptions
{
    apiOrigin:     string;          // https://api.surtiauto.com.co
    mediaOrigin?:  string;          // bucket público de R2 con las fotos
    isDevelopment: boolean;         // next dev necesita eval y el websocket de recarga
}

// GTM carga GA4 y Clarity (solo con consentimiento). Sentry no aparece: sale por /monitoring, mismo dominio.
const GOOGLE_TAG_HOSTS     = ['https://www.googletagmanager.com'];
const GOOGLE_ANALYTICS     = ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com'];
const CLARITY_SCRIPT_HOSTS = ['https://www.clarity.ms', 'https://scripts.clarity.ms'];
const CLARITY_DATA_HOSTS   = ['https://*.clarity.ms', 'https://c.bing.com'];

export const toOrigin = (url: string | undefined): string | undefined =>
{
    if (!url) return undefined;
    try
    {
        return new URL(/^https?:\/\//.test(url) ? url : `https://${url}`).origin;
    }
    catch
    {
        return undefined;
    }
};

export const buildContentSecurityPolicy = ({apiOrigin, mediaOrigin, isDevelopment}: ContentSecurityPolicyOptions): string =>
{
    const optionalMedia = mediaOrigin ? [mediaOrigin] : [];
    const directives: Record<string, string[]> = {
        'default-src':     ["'self'"],
        'script-src':      ["'self'", "'unsafe-inline'", ...(isDevelopment ? ["'unsafe-eval'"] : []), ...GOOGLE_TAG_HOSTS, ...CLARITY_SCRIPT_HOSTS],
        'connect-src':     ["'self'", apiOrigin, ...GOOGLE_ANALYTICS, ...CLARITY_DATA_HOSTS, ...(isDevelopment ? ['ws:'] : [])],
        'img-src':         ["'self'", 'data:', 'blob:', ...optionalMedia, ...GOOGLE_ANALYTICS, ...CLARITY_DATA_HOSTS],
        'style-src':       ["'self'", "'unsafe-inline'"],              // banner de cookies y estilos en línea de Next
        'font-src':        ["'self'"],                                 // next/font sirve las fuentes desde el sitio
        'worker-src':      ["'self'", 'blob:'],                        // el replay de Sentry comprime en un worker
        'frame-src':       ["'none'"],
        'object-src':      ["'none'"],
        'base-uri':        ["'self'"],
        'form-action':     ["'self'", 'https://wa.me', 'https://api.whatsapp.com'],
        'frame-ancestors': ["'none'"],
    };

    const policy = Object.entries(directives).map(([directive, sources]) => `${directive} ${sources.join(' ')}`);
    // Con la API en https (Vercel) se fuerza https para todo; en local la API es http://localhost
    if (apiOrigin.startsWith('https://')) policy.push('upgrade-insecure-requests');
    return policy.join('; ');
};
