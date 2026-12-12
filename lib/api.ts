import 'server-only';
import {API_BASE_URL} from './constants';

// Tags que el backend revalida al cambiar el catálogo (backend/src/interfaces/CacheTag.ts)
export type CacheTag = 'products' | 'categories' | 'sections' | 'settings';

interface ApiGetOptions
{
    tags:        CacheTag[];
    revalidate?: number;
}

// Una línea legible en vez del AggregateError completo de undici
const describeRequestError = (requestError: unknown): string =>
{
    const causeCode = (requestError as {cause?: {code?: string}})?.cause?.code;
    if (causeCode === 'ECONNREFUSED') return `la API no responde en ${API_BASE_URL} (¿está corriendo el backend?)`;
    return requestError instanceof Error ? requestError.message : String(requestError);
};

// ─── FETCH DE SERVIDOR ─────────────────────────────────────────────────────────
// Solo para server components de la tienda. Devuelve null en 404 o si la API falla,
// para que la página decida entre notFound() y un estado vacío sin romper el render.

export async function apiGet<Result>(path: string, {tags, revalidate = 300}: ApiGetOptions): Promise<Result | null>
{
    try
    {
        const response = await fetch(`${API_BASE_URL}/${path}`, {next: {revalidate, tags}});
        if (response.status === 404) return null;
        if (!response.ok) throw new Error(`API ${response.status} ${path}`);
        return await response.json() as Result;
    }
    catch (requestError)
    {
        console.error(`[apiGet] ${path} → ${describeRequestError(requestError)}`);
        return null;
    }
}
