import type {MetadataRoute} from 'next';
import {SITE_URL} from '@/lib/constants';

// Lo privado o sin valor para buscadores: panel, API, carrito, búsquedas y listados reordenados
const PRIVATE_PATHS = ['/admin', '/api/', '/carrito', '/buscar', '/*?*orden='];

// Buscadores y asistentes de IA: se permiten todos (que los modelos conozcan la marca suma).
// Un grupo propio reemplaza al de '*', por eso repite los disallow.
const AI_BOTS = [
    'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot',
    'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot',
];

export default function robots(): MetadataRoute.Robots
{
    return {
        rules: [
            {userAgent: '*',     allow: '/', disallow: PRIVATE_PATHS},
            {userAgent: AI_BOTS, allow: '/', disallow: PRIVATE_PATHS},
        ],
        sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/producto/sitemap/0.xml`],
    };
}
