import type {MetadataRoute} from 'next';
import type {Category} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {SITE_URL} from '@/lib/constants';

// Páginas fijas que existen hoy. Las de ayuda y legales se suman aquí cuando se publiquen.
const STATIC_PATHS = ['', '/catalogo'];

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
