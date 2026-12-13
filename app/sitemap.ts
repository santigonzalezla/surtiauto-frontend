import type {MetadataRoute} from 'next';
import type {Category} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {SITE_URL} from '@/lib/constants';
import {CONTENT_PATHS} from '@/lib/site-links';

// Home, catálogo y las páginas de ayuda, empresa y legales (las mismas del footer)
const STATIC_PATHS = ['', '/catalogo', ...CONTENT_PATHS];

// Páginas fijas y categorías. Los productos van en /producto/sitemap/[id].xml (por bloques).
// Solo URL canónicas que responden 200: las categorías vacías no entran.
export default async function sitemap(): Promise<MetadataRoute.Sitemap>
{
    const categories = await apiGet<Category[]>('category', {tags: ['categories']});

    const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map(path => ({url: `${SITE_URL}${path}`}));

    const categoryEntries: MetadataRoute.Sitemap = (categories ?? [])
        .filter(category => category.productCount > 0)
        .map(category => ({url: `${SITE_URL}/categoria/${category.slug}`, lastModified: category.updatedAt}));

    return [...staticEntries, ...categoryEntries];
}
