import type {ProductFeedSource} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {buildGoogleFeed, hasFeedImage, toFeedItem} from '@/lib/seo/feeds';

// Merchant Center lo descarga a diario; el backend lo revalida con el tag 'products' al cambiar un precio
export const revalidate = 3600;

export async function GET()
{
    const products = await apiGet<ProductFeedSource[]>('product/feed', {tags: ['products']});
    // Si la API falla no se publica un feed vacío: Google daría de baja todo el catálogo
    if (!products) return new Response('Catálogo no disponible', {status: 503});

    return new Response(buildGoogleFeed(products.filter(hasFeedImage).map(toFeedItem)), {
        headers: {'Content-Type': 'application/xml; charset=utf-8'},
    });
}
