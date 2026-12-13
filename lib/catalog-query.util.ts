// ─── ESTADO DEL CATÁLOGO EN LA URL ─────────────────────────────────────────────
// Los filtros viven en la URL (compartible, funciona sin JavaScript y con el botón atrás).
// URL en español para la persona; la query de la API usa los nombres del backend.

export type SearchParamsRecord = Record<string, string | string[] | undefined>;
export type CatalogView        = 'grid' | 'list';

export const CATALOG_PAGE_SIZE = 24;
// "Cargar más" acumula páginas; más allá de este tope conviene afinar los filtros
export const MAX_ACCUMULATED_PAGES = 4;

export const SORT_OPTIONS = [
    {value: 'relevancia',   label: 'Más relevantes',   apiSort: 'recommended'},
    {value: 'menor-precio', label: 'Menor precio',     apiSort: 'price-asc'},
    {value: 'mayor-precio', label: 'Mayor precio',     apiSort: 'price-desc'},
    {value: 'recientes',    label: 'Más recientes',    apiSort: 'newest'},
    {value: 'nombre',       label: 'Nombre (A a la Z)', apiSort: 'name'},
] as const;

export type CatalogSort = (typeof SORT_OPTIONS)[number]['value'];

// Mismos límites que el backend (ProductFiltersDto.search)
export const SEARCH_TERM_MIN_LENGTH = 2;
export const SEARCH_TERM_MAX_LENGTH = 80;

const DEFAULT_SORT: CatalogSort = 'relevancia';

export interface CatalogState
{
    searchTerm:     string | undefined;
    brands:         string[];
    attributes:     Record<string, string>;
    minPrice:       number | undefined;
    maxPrice:       number | undefined;
    isInStockOnly:  boolean;
    isVolumeOnly:   boolean;
    sort:           CatalogSort;
    view:           CatalogView;
    page:           number;
}

export const EMPTY_CATALOG_STATE: CatalogState = {
    searchTerm:    undefined,
    brands:        [],
    attributes:    {},
    minPrice:      undefined,
    maxPrice:      undefined,
    isInStockOnly: false,
    isVolumeOnly:  false,
    sort:          DEFAULT_SORT,
    view:          'grid',
    page:          1,
};

// ─── LECTURA ───────────────────────────────────────────────────────────────────

const toList = (rawValue: string | string[] | undefined): string[] =>
    (Array.isArray(rawValue) ? rawValue : rawValue ? [rawValue] : []).map(value => value.trim()).filter(Boolean);

const toPositiveInteger = (rawValue: string | string[] | undefined): number | undefined =>
{
    const parsedNumber = Number(toList(rawValue)[0]);
    return Number.isInteger(parsedNumber) && parsedNumber >= 0 ? parsedNumber : undefined;
};

// "ancho:205" → ['ancho', '205']; los valores pueden traer ":" (se corta solo en el primero)
const toAttributeEntry = (rawAttribute: string): [string, string] | null =>
{
    const separatorIndex = rawAttribute.indexOf(':');
    if (separatorIndex <= 0) return null;
    const attributeKey   = rawAttribute.slice(0, separatorIndex).trim();
    const attributeValue = rawAttribute.slice(separatorIndex + 1).trim();
    return attributeKey && attributeValue ? [attributeKey, attributeValue] : null;
};

// "  filtro   aceite " → "filtro aceite"; fuera de los límites no hay búsqueda
const toSearchTerm = (rawValue: string | string[] | undefined): string | undefined =>
{
    const searchTerm = (toList(rawValue)[0] ?? '').replace(/\s+/g, ' ');
    return searchTerm.length >= SEARCH_TERM_MIN_LENGTH ? searchTerm.slice(0, SEARCH_TERM_MAX_LENGTH) : undefined;
};

const isCatalogSort = (rawSort: string | undefined): rawSort is CatalogSort =>
    SORT_OPTIONS.some(sortOption => sortOption.value === rawSort);

export const parseCatalogState = (searchParams: SearchParamsRecord): CatalogState =>
{
    const rawSort = toList(searchParams.orden)[0];
    const page    = toPositiveInteger(searchParams.pagina);

    return {
        searchTerm:    toSearchTerm(searchParams.q),
        brands:        [...new Set(toList(searchParams.marca))].slice(0, 20),
        attributes:    Object.fromEntries(toList(searchParams.atributo).map(toAttributeEntry).filter(entry => entry !== null).slice(0, 10)),
        minPrice:      toPositiveInteger(searchParams.min),
        maxPrice:      toPositiveInteger(searchParams.max),
        isInStockOnly: toList(searchParams.stock)[0] === '1',
        isVolumeOnly:  toList(searchParams.volumen)[0] === '1',
        sort:          isCatalogSort(rawSort) ? rawSort : DEFAULT_SORT,
        view:          toList(searchParams.vista)[0] === 'lista' ? 'list' : 'grid',
        page:          page && page > 0 ? page : 1,
    };
};

// ─── ESCRITURA ─────────────────────────────────────────────────────────────────

// Dónde vive un listado: la categoría manda; sin categoría, la búsqueda va a /buscar y lo demás a /catalogo
export const buildListingPath = (categorySlug: string | undefined, searchTerm: string | undefined): string =>
{
    if (categorySlug) return `/categoria/${categorySlug}`;
    return searchTerm ? '/buscar' : '/catalogo';
};

// URL de la tienda con los valores por defecto omitidos: /categoria/llantas?marca=Michelin&vista=lista
export const buildCatalogHref = (basePath: string, state: CatalogState): string =>
{
    const urlParams = new URLSearchParams();
    if (state.searchTerm)             urlParams.set('q', state.searchTerm);
    for (const brandName of state.brands) urlParams.append('marca', brandName);
    for (const [attributeKey, attributeValue] of Object.entries(state.attributes)) urlParams.append('atributo', `${attributeKey}:${attributeValue}`);
    if (state.minPrice !== undefined) urlParams.set('min', String(state.minPrice));
    if (state.maxPrice !== undefined) urlParams.set('max', String(state.maxPrice));
    if (state.isInStockOnly)          urlParams.set('stock', '1');
    if (state.isVolumeOnly)           urlParams.set('volumen', '1');
    if (state.sort !== DEFAULT_SORT)  urlParams.set('orden', state.sort);
    if (state.view === 'list')        urlParams.set('vista', 'lista');
    if (state.page > 1)               urlParams.set('pagina', String(state.page));

    const queryString = urlParams.toString();
    return queryString ? `${basePath}?${queryString}` : basePath;
};

// Lo que acota resultados: búsqueda y filtros (orden, vista y página no cuentan)
const buildFilterParams = (state: CatalogState, categorySlug: string | undefined): URLSearchParams =>
{
    const apiParams      = new URLSearchParams();
    const attributeQuery = Object.entries(state.attributes).map(([attributeKey, attributeValue]) => `${attributeKey}:${attributeValue}`).join(',');

    if (state.searchTerm)             apiParams.set('search', state.searchTerm);
    if (categorySlug)                 apiParams.set('category', categorySlug);
    if (state.brands.length > 0)      apiParams.set('brand', state.brands.join(','));
    if (attributeQuery)               apiParams.set('attributes', attributeQuery);
    if (state.minPrice !== undefined) apiParams.set('minPrice', String(state.minPrice));
    if (state.maxPrice !== undefined) apiParams.set('maxPrice', String(state.maxPrice));
    if (state.isInStockOnly)          apiParams.set('inStock', 'true');
    if (state.isVolumeOnly)           apiParams.set('hasVolumePrice', 'true');
    return apiParams;
};

export const buildProductsApiPath = (state: CatalogState, categorySlug: string | undefined, {page, limit}: {page: number; limit: number}): string =>
{
    const apiParams = buildFilterParams(state, categorySlug);
    apiParams.set('sort', SORT_OPTIONS.find(sortOption => sortOption.value === state.sort)?.apiSort ?? 'recommended');
    apiParams.set('page', String(page));
    apiParams.set('limit', String(limit));
    return `product?${apiParams.toString()}`;
};

export const buildFacetsApiPath = (state: CatalogState, categorySlug: string | undefined): string =>
{
    const queryString = buildFilterParams(state, categorySlug).toString();
    return queryString ? `product/facets?${queryString}` : 'product/facets';
};

// La búsqueda no cuenta como filtro: se quita aparte
export const countActiveFilters = (state: CatalogState): number =>
    state.brands.length
    + Object.keys(state.attributes).length
    + (state.minPrice !== undefined || state.maxPrice !== undefined ? 1 : 0)
    + (state.isInStockOnly ? 1 : 0)
    + (state.isVolumeOnly ? 1 : 0);

// Al cambiar un filtro se vuelve a la primera página: la lista ya no es la misma
export const withFilterChange = (state: CatalogState, changes: Partial<CatalogState>): CatalogState =>
    ({...state, ...changes, page: 1});

export const toggleListValue = (values: string[], toggledValue: string): string[] =>
    (values.includes(toggledValue) ? values.filter(value => value !== toggledValue) : [...values, toggledValue]);
