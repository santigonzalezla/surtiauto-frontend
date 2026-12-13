import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import CatalogView from '@/app/components/store/catalogview/CatalogView';
import type {Category} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import type {SearchParamsRecord} from '@/lib/catalog-query.util';

interface CategoryPageProps
{
    params:       Promise<{slug: string}>;
    searchParams: Promise<SearchParamsRecord>;
}

const fetchCategory = (slug: string) => apiGet<Category>(`category/${encodeURIComponent(slug)}`, {tags: ['categories']});

// Los listados filtrados no se indexan: la categoría limpia es la canónica
export async function generateMetadata({params, searchParams}: CategoryPageProps): Promise<Metadata>
{
    const [{slug}, filters] = await Promise.all([params, searchParams]);
    const category          = await fetchCategory(slug);
    if (!category) return {title: 'Categoría no encontrada'};

    return {
        title:       category.name,
        description: category.description ?? `${category.name} con precio por volumen: entre más unidades llevas, menos pagas por cada una. Envíos a toda Colombia.`,
        alternates:  {canonical: `/categoria/${category.slug}`},
        robots:      {index: Object.keys(filters).length === 0, follow: true},
    };
}

export default async function CategoryPage({params, searchParams}: CategoryPageProps)
{
    const [{slug}, filters] = await Promise.all([params, searchParams]);
    const category          = await fetchCategory(slug);
    if (!category) notFound();

    return <CatalogView category={category} searchParams={filters}/>;
}
