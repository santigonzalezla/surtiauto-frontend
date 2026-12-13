import type {Metadata} from 'next';
import CatalogView from '@/app/components/store/catalogview/CatalogView';
import type {SearchParamsRecord} from '@/lib/catalog-query.util';

interface CatalogPageProps
{
    searchParams: Promise<SearchParamsRecord>;
}

// Los listados filtrados no se indexan: la versión limpia es la canónica
export async function generateMetadata({searchParams}: CatalogPageProps): Promise<Metadata>
{
    const hasFilters = Object.keys(await searchParams).length > 0;

    return {
        title:       'Catálogo de repuestos y aseo automotriz',
        description: 'Todo el catálogo de Surtiauto con precio por volumen: entre más unidades llevas, menos pagas por cada una. Pide por WhatsApp.',
        alternates:  {canonical: '/catalogo'},
        robots:      {index: !hasFilters, follow: true},
    };
}

export default async function CatalogPage({searchParams}: CatalogPageProps)
{
    return <CatalogView searchParams={await searchParams}/>;
}
