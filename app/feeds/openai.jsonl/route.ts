import type {ProductFeedSource} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {buildOpenAiFeed, hasFeedImage, toFeedItem} from '@/lib/seo/feeds';

// Feed para ChatGPT (Business Hub): mismos productos y precios que el de Google
export const revalidate = 3600;

export async function GET()
{
    const products = await apiGet<ProductFeedSource[]>('product/feed', {tags: ['products']});
    if (!products) return new Response('Catálogo no disponible', {status: 503});

    return new Response(buildOpenAiFeed(products.filter(hasFeedImage).map(toFeedItem)), {
        headers: {'Content-Type': 'application/jsonl; charset=utf-8'},
    });
}
