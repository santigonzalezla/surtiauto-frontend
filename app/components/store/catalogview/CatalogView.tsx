import CatalogEmpty from '@/app/components/store/catalogempty/CatalogEmpty';
import CatalogFilters from '@/app/components/store/catalogfilters/CatalogFilters';
import CatalogHeader from '@/app/components/store/catalogheader/CatalogHeader';
import CatalogResults from '@/app/components/store/catalogresults/CatalogResults';
import ProductRail from '@/app/components/store/productrail/ProductRail';
import SearchTracker from '@/app/components/store/searchtracker/SearchTracker';
import Chip from '@/app/components/ui/chip/Chip';
import type {Category, Paginated, ProductCard, ProductFacets} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {buildCatalogHref, buildFacetsApiPath, buildListingPath, buildProductsApiPath, CATALOG_PAGE_SIZE, countActiveFilters, EMPTY_CATALOG_STATE, MAX_ACCUMULATED_PAGES, parseCatalogState, type SearchParamsRecord} from '@/lib/catalog-query.util';
import styles from './catalogview.module.css';

interface CatalogViewProps
{
    category?:    Category;
    searchParams: SearchParamsRecord;
}

// Listado de la tienda (Figma Tienda resultados / lista / sin resultados), compartido por /catalogo, /categoria/[slug] y /buscar.
// Se pinta en el servidor: los filtros están en la URL y los buscadores ven los productos.
const CatalogView = async ({category, searchParams}: CatalogViewProps) =>
{
    const state       = parseCatalogState(searchParams);
    const basePath    = buildListingPath(category?.slug, state.searchTerm);
    const loadedPages = Math.min(state.page, MAX_ACCUMULATED_PAGES);

    const [categories, productPage, facets] = await Promise.all([
        apiGet<Category[]>('category', {tags: ['categories']}),
        apiGet<Paginated<ProductCard>>(buildProductsApiPath(state, category?.slug, {page: 1, limit: loadedPages * CATALOG_PAGE_SIZE}), {tags: ['products']}),
        apiGet<ProductFacets>(buildFacetsApiPath(state, category?.slug), {tags: ['products', 'categories']}),
    ]);

    const products          = productPage?.data ?? [];
    const total             = productPage?.total ?? 0;
    const activeFilterCount = countActiveFilters(state);
    const suggestions       = total === 0 ? await apiGet<ProductCard[]>('product/featured', {tags: ['products']}) : null;
    // Al cambiar los filtros la lista se reinicia: la clave cambia con todo menos la página
    const resultsKey        = buildCatalogHref(basePath, {...state, page: 1});
    const productList       = state.searchTerm
        ? {listId: 'busqueda', listName: 'Búsqueda'}
        : {listId: category ? `categoria-${category.slug}` : 'catalogo', listName: category?.name ?? 'Catálogo'};

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                {state.searchTerm && <SearchTracker searchTerm={state.searchTerm} resultCount={total}/>}
                <nav aria-label="Categorías" className={styles.chips}>
                    <Chip label="Todo" href="/catalogo" isSelected={!category}/>
                    {(categories ?? []).map(categoryItem => (
                        <Chip key={categoryItem.id} label={categoryItem.name} href={`/categoria/${categoryItem.slug}`} isSelected={categoryItem.slug === category?.slug}/>
                    ))}
                </nav>

                <CatalogHeader
                    basePath={basePath}
                    title={state.searchTerm ? `Resultados para “${state.searchTerm}”` : (category?.name ?? 'Catálogo')}
                    categoryName={category?.name}
                    state={state}
                    facets={facets}
                    total={total}
                />

                {category?.introText && !state.searchTerm && <p className={styles.intro}>{category.introText}</p>}

                <div className={styles.body}>
                    <CatalogFilters basePath={basePath} categorySlug={category?.slug} state={state} facets={facets} resultCount={total}/>

                    {total > 0
                        ? <CatalogResults key={resultsKey} basePath={basePath} productList={productList} categorySlug={category?.slug} state={state} initialProducts={products} loadedPages={loadedPages} total={total}/>
                        : (
                            <div className={styles.emptyColumn}>
                                <CatalogEmpty
                                    categoryName={category?.name}
                                    searchTerm={state.searchTerm}
                                    activeFilterCount={activeFilterCount}
                                    clearFiltersHref={buildCatalogHref(basePath, {...EMPTY_CATALOG_STATE, searchTerm: state.searchTerm, view: state.view})}
                                />
                                {suggestions && suggestions.length > 0 && (
                                    <ProductRail id="catalog-suggestions" title="Te puede interesar" products={suggestions} link={{label: 'Ver todo', href: '/catalogo'}}/>
                                )}
                            </div>
                        )}
                </div>
            </div>
        </div>
    );
};

export default CatalogView;
