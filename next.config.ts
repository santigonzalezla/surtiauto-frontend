import type {NextConfig} from 'next';
import {withSentryConfig} from '@sentry/nextjs/config';

// En Vercel la API es obligatoria y con https: sin ella la tienda se publicaría vacía
if (process.env.VERCEL && !/^https:\/\//.test(process.env.NEXT_PUBLIC_API_BASE_URL ?? ''))
    throw new Error('Falta NEXT_PUBLIC_API_BASE_URL (o no empieza por https://). Agrégala en Vercel → Settings → Environment Variables.');

const mediaHost = process.env.NEXT_PUBLIC_MEDIA_HOST?.replace(/^https?:\/\//, '').replace(/\/.*$/, '') || undefined;

// Headers fijos de seguridad. La CSP con nonce llega con GTM y el banner de cookies (proxy.ts)
const SECURITY_HEADERS = [
    {key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload'},
    {key: 'X-Content-Type-Options',    value: 'nosniff'},
    {key: 'X-Frame-Options',           value: 'DENY'},
    {key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin'},
    {key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()'},
];

const nextConfig: NextConfig = {
    headers: async () => [{source: '/:path*', headers: SECURITY_HEADERS}],
    reactCompiler: true,
    poweredByHeader: false,
    images: {
        formats:        ['image/avif', 'image/webp'],
        remotePatterns: mediaHost ? [{protocol: 'https', hostname: mediaHost, pathname: '/**'}] : [],
    },
    // Íconos SVG como componentes React (import {Cart} from '@/app/components/svg').
    // Los SVG del Figma traen el azul marino fijo: se cambia a currentColor para colorearlos con CSS.
    turbopack: {
        rules: {
            '*.svg': {
                loaders: [{
                    loader:  '@svgr/webpack',
                    options: {replaceAttrValues: {'#0B2545': 'currentColor', '#5C677D': 'currentColor'}},
                }],
                as: '*.js',
            },
        },
    },
};

// Sentry: los errores salen por /monitoring (mismo dominio: no los bloquean los bloqueadores y la CSP queda simple).
// Los source maps se suben solo si hay SENTRY_AUTH_TOKEN (en Vercel); en local el build no los necesita.
export default withSentryConfig(nextConfig, {
    org:                   process.env.SENTRY_ORG,
    project:               process.env.SENTRY_PROJECT,
    authToken:             process.env.SENTRY_AUTH_TOKEN,
    tunnelRoute:           '/monitoring',
    silent:                !process.env.CI,
    widenClientFileUpload: true,
    sourcemaps:            {disable: !process.env.SENTRY_AUTH_TOKEN, delete: true},
    telemetry:             false,
});
