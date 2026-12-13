import type {MetadataRoute} from 'next';
import type {ProductSitemapEntry} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {SITE_URL} from '@/lib/constants';
import {toAbsoluteUrl} from '@/lib/seo/jsonld';

// Google acepta 50.000 URL por archivo: se deja margen
const PRODUCTS_PER_SITEMAP = 45_000;

// Un archivo por bloque: /producto/sitemap/0.xml, 1.xml… Siempre existe el 0 (robots.ts lo anuncia).
export async function generateSitemaps()
{
    const productCount = await apiGet<{count: number}>('product/count', {tags: ['products']});
    const sitemapCount = Math.max(1, Math.ceil((productCount?.count ?? 0) / PRODUCTS_PER_SITEMAP));
    return Array.from({length: sitemapCount}, (_unused, sitemapIndex) => ({id: String(sitemapIndex)}));
}

// lastModified = updatedAt real de la base; la foto principal va para Google Imágenes
export default async function sitemap({id}: {id: Promise<string>}): Promise<MetadataRoute.Sitemap>
{
    const sitemapIndex   = Number(await id);
    const productEntries = await apiGet<ProductSitemapEntry[]>('product/sitemap', {tags: ['products']});
    const blockStart     = sitemapIndex * PRODUCTS_PER_SITEMAP;

    return (productEntries ?? []).slice(blockStart, blockStart + PRODUCTS_PER_SITEMAP).map(productEntry => ({
        url:          `${SITE_URL}/producto/${productEntry.slug}`,
        lastModified: productEntry.updatedAt,
        ...(productEntry.imageUrl && {images: [toAbsoluteUrl(productEntry.imageUrl)]}),
    }));
}
