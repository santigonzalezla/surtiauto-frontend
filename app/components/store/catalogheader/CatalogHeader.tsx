import Link from 'next/link';
import {X} from 'lucide-react';
import SortSelect from '@/app/components/store/sortselect/SortSelect';
import type {ProductFacets} from '@/app/interfaces/interfaces';
import {buildCatalogHref, buildListingPath, type CatalogState, EMPTY_CATALOG_STATE, toggleListValue, withFilterChange} from '@/lib/catalog-query.util';
import {formatCOP} from '@/lib/format';
import styles from './catalogheader.module.css';

interface CatalogHeaderProps
{
    basePath:      string;
    title:         string;
    categoryName?: string;
    state:         CatalogState;
    facets:        ProductFacets | null;
    total:         number;
}

interface ActiveFilter
{
    label:     string;
    removeUrl: string;
}

const describePrice = (minPrice: number | undefined, maxPrice: number | undefined): string =>
{
    if (minPrice !== undefined && maxPrice !== undefined) return `${formatCOP(minPrice)} a ${formatCOP(maxPrice)}`;
    return minPrice !== undefined ? `Desde ${formatCOP(minPrice)}` : `Hasta ${formatCOP(maxPrice ?? 0)}`;
};

// Cada filtro activo con el enlace que lo quita
const buildActiveFilters = (basePath: string, state: CatalogState, facets: ProductFacets | null, categoryName: string | undefined): ActiveFilter[] =>
{
    const hrefWith = (changes: Partial<CatalogState>) => buildCatalogHref(basePath, withFilterChange(state, changes));
    const activeFilters: ActiveFilter[] = [];

    // Quitar la búsqueda deja la categoría; quitar la categoría deja la búsqueda
    const pathWithoutSearch = basePath === '/buscar' ? '/catalogo' : basePath;
    if (state.searchTerm) activeFilters.push({label: `“${state.searchTerm}”`, removeUrl: buildCatalogHref(pathWithoutSearch, withFilterChange(state, {searchTerm: undefined}))});
    if (categoryName)     activeFilters.push({label: categoryName, removeUrl: buildCatalogHref(buildListingPath(undefined, state.searchTerm), withFilterChange(state, {attributes: {}}))});

    for (const [attributeKey, attributeValue] of Object.entries(state.attributes))
    {
        const attributeFacet = facets?.attributes.find(attribute => attribute.key === attributeKey);
        const {[attributeKey]: _removedValue, ...otherAttributes} = state.attributes;
        const valueWithUnit  = attributeFacet?.unit ? `${attributeValue} ${attributeFacet.unit}` : attributeValue;
        activeFilters.push({label: `${attributeFacet?.name ?? attributeKey}: ${valueWithUnit}`, removeUrl: hrefWith({attributes: otherAttributes})});
    }

    for (const brandName of state.brands)
        activeFilters.push({label: brandName, removeUrl: hrefWith({brands: toggleListValue(state.brands, brandName)})});

    if (state.minPrice !== undefined || state.maxPrice !== undefined)
        activeFilters.push({label: describePrice(state.minPrice, state.maxPrice), removeUrl: hrefWith({minPrice: undefined, maxPrice: undefined})});

    if (state.isInStockOnly) activeFilters.push({label: 'Con stock', removeUrl: hrefWith({isInStockOnly: false})});
    if (state.isVolumeOnly)  activeFilters.push({label: 'Solo con precio por volumen', removeUrl: hrefWith({isVolumeOnly: false})});

    return activeFilters;
};

// Encabezado del listado (Figma Encabezado resultados): migas, título, orden, vista y filtros activos
const CatalogHeader = ({basePath, title, categoryName, state, facets, total}: CatalogHeaderProps) =>
{
    const activeFilters = buildActiveFilters(basePath, state, facets, categoryName);
    const clearAllHref  = buildCatalogHref('/catalogo', {...EMPTY_CATALOG_STATE, view: state.view});
    const currentCrumb  = state.searchTerm ? 'Búsqueda' : categoryName;
    const viewHref      = (view: CatalogState['view']) => buildCatalogHref(basePath, {...state, view});

    return (
        <header className={styles.header}>
            <nav aria-label="Migas de pan">
                <ol className={styles.breadcrumb}>
                    <li><Link href="/">Inicio</Link></li>
                    {currentCrumb
                        ? <><li><Link href="/catalogo">Catálogo</Link></li><li aria-current="page">{currentCrumb}</li></>
                        : <li aria-current="page">Catálogo</li>}
                </ol>
            </nav>

            <div className={styles.titleRow}>
                <div className={styles.titleBlock}>
                    <h1 className={styles.title}>{title}</h1>
                    <p className={styles.subtitle}>
                        {total} {total === 1 ? 'producto' : 'productos'} · precios con IVA incluido · compra por volumen disponible
                    </p>
                </div>

                <div className={styles.controls}>
                    <SortSelect basePath={basePath} state={state}/>
                    <nav className={styles.viewToggle} aria-label="Vista de resultados">
                        <Link href={viewHref('grid')} className={styles.viewOption} aria-current={state.view === 'grid' ? 'true' : undefined} scroll={false}>Grilla</Link>
                        <Link href={viewHref('list')} className={styles.viewOption} aria-current={state.view === 'list' ? 'true' : undefined} scroll={false}>Lista</Link>
                    </nav>
                </div>
            </div>

            {activeFilters.length > 0 && (
                <div className={styles.activeFilters}>
                    <span className={styles.activeLabel}>Filtrando por:</span>
                    {activeFilters.map(activeFilter => (
                        <Link key={activeFilter.label} href={activeFilter.removeUrl} className={styles.pill} scroll={false} aria-label={`Quitar filtro ${activeFilter.label}`}>
                            {activeFilter.label}
                            <X aria-hidden="true"/>
                        </Link>
                    ))}
                    <Link href={clearAllHref} className={styles.clearAll} scroll={false}>Limpiar todo</Link>
                </div>
            )}
        </header>
    );
};

export default CatalogHeader;
