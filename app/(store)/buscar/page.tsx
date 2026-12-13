import type {Metadata} from 'next';
import {redirect} from 'next/navigation';
import CatalogView from '@/app/components/store/catalogview/CatalogView';
import {buildCatalogHref, parseCatalogState, type SearchParamsRecord} from '@/lib/catalog-query.util';

interface SearchPageProps
{
    searchParams: Promise<SearchParamsRecord>;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Los resultados de búsqueda no se indexan (contenido infinito y duplicado), pero sus enlaces sí se siguen
export async function generateMetadata({searchParams}: SearchPageProps): Promise<Metadata>
{
    const {searchTerm} = parseCatalogState(await searchParams);

    return {
        title:  searchTerm ? `Resultados para “${searchTerm}”` : 'Buscar',
        robots: {index: false, follow: true},
    };
}

// El buscador del encabezado llega aquí con ?q= y, si se eligió, ?categoria=.
// Buscar dentro de una categoría es su página con ?q=: así hay una sola URL para lo mismo.
export default async function SearchPage({searchParams}: SearchPageProps)
{
    const rawParams = await searchParams;
    const state     = parseCatalogState(rawParams);
    const rawSlug   = Array.isArray(rawParams.categoria) ? rawParams.categoria[0] : rawParams.categoria;

    if (!state.searchTerm) redirect('/catalogo');
    if (rawSlug && SLUG_PATTERN.test(rawSlug)) redirect(buildCatalogHref(`/categoria/${rawSlug}`, state));

    return <CatalogView searchParams={rawParams}/>;
}
