import {PRODUCT_STATUS_LABELS, ProductStatus} from '@/app/interfaces/enums';
import type {StatusPillTone} from '@/app/components/admin/statuspill/StatusPill';
import type {AdminProductCard, ProductCatalogSummary} from '@/app/interfaces/interfaces';
import {calculateDiscountPercent, findBestTier} from './price-tier.util';

// ─── FILTROS (viven en la URL: se pueden compartir y sobreviven al recargar) ───

export type ProductStatusFilter = 'all' | 'published' | 'draft' | 'archived' | 'out-of-stock' | 'trash';

export const PRODUCT_STATUS_FILTERS: {value: ProductStatusFilter; label: string; query: Record<string, string>}[] = [
    {value: 'all',          label: 'Estado: todos', query: {}},
    {value: 'published',    label: 'Publicados',    query: {status: ProductStatus.PUBLISHED}},
    {value: 'draft',        label: 'Borradores',    query: {status: ProductStatus.DRAFT}},
    {value: 'archived',     label: 'Archivados',    query: {status: ProductStatus.ARCHIVED}},
    {value: 'out-of-stock', label: 'Sin stock',     query: {outOfStock: 'true'}},
    {value: 'trash',        label: 'Papelera',      query: {inTrash: 'true'}},
];

export const PRODUCT_PAGE_SIZE = 20;

export interface ProductListFilters
{
    search:   string;
    category: string;              // slug; '' = todas
    status:   ProductStatusFilter;
    page:     number;
}

// Parámetros en español de la URL del panel (?buscar=&categoria=&estado=&pagina=)
export const readProductListFilters = (searchParams: URLSearchParams): ProductListFilters =>
{
    const status = searchParams.get('estado') as ProductStatusFilter | null;
    const page   = Number(searchParams.get('pagina'));
    return {
        search:   searchParams.get('buscar') ?? '',
        category: searchParams.get('categoria') ?? '',
        status:   PRODUCT_STATUS_FILTERS.some(statusFilter => statusFilter.value === status) ? status! : 'all',
        page:     Number.isInteger(page) && page > 0 ? page : 1,
    };
};

// Cambiar un filtro vuelve a la página 1; los valores por defecto no ensucian la URL
export const buildProductListHref = (filters: ProductListFilters, changes: Partial<ProductListFilters>): string =>
{
    const nextFilters = {...filters, page: 1, ...changes};
    const query       = new URLSearchParams();
    if (nextFilters.search.trim()) query.set('buscar', nextFilters.search.trim());
    if (nextFilters.category)      query.set('categoria', nextFilters.category);
    if (nextFilters.status !== 'all') query.set('estado', nextFilters.status);
    if (nextFilters.page > 1)      query.set('pagina', String(nextFilters.page));
    const queryText = query.toString();
    return queryText ? `/admin/productos?${queryText}` : '/admin/productos';
};

export const buildProductListUrl = (filters: ProductListFilters): string =>
{
    const statusQuery = PRODUCT_STATUS_FILTERS.find(statusFilter => statusFilter.value === filters.status)?.query ?? {};
    const query       = new URLSearchParams({page: String(filters.page), limit: String(PRODUCT_PAGE_SIZE), sort: 'newest', ...statusQuery});
    if (filters.search.trim()) query.set('search', filters.search.trim());
    if (filters.category)      query.set('category', filters.category);
    return `admin/product?${query.toString()}`;
};

// ─── TEXTOS DE LA TABLA ────────────────────────────────────────────────────────

const pluralize = (count: number, singular: string, plural: string): string => `${count} ${count === 1 ? singular : plural}`;

// "248 productos · 7 sin stock · 12 borradores"
export const describeCatalog = (summary: ProductCatalogSummary): string =>
    [
        pluralize(summary.total, 'producto', 'productos'),
        summary.outOfStock ? `${summary.outOfStock} sin stock` : null,
        summary.drafts ? pluralize(summary.drafts, 'borrador', 'borradores') : null,
    ].filter(Boolean).join(' · ');

// "4 escalas · hasta −16%"; null si el producto se vende solo a precio base
export const describeTiers = (product: Pick<AdminProductCard, 'basePrice' | 'priceTiers'>): string | null =>
{
    const bestTier = findBestTier(product.priceTiers);
    if (!bestTier) return null;
    const discountPercent = calculateDiscountPercent(product.basePrice, bestTier.unitPrice);
    return `${pluralize(product.priceTiers.length, 'escala', 'escalas')} · hasta −${discountPercent}%`;
};

export const describeStock = (stock: number): string => (stock === 0 ? '0 u · agotado' : `${stock} u`);

// Un publicado sin unidades se marca "Sin stock": es lo que el equipo tiene que resolver
export const productStatusPill = (product: Pick<AdminProductCard, 'status' | 'stock'>): {label: string; tone: StatusPillTone} =>
{
    if (product.status === ProductStatus.PUBLISHED && product.stock === 0) return {label: 'Sin stock', tone: 'danger'};
    if (product.status === ProductStatus.PUBLISHED) return {label: PRODUCT_STATUS_LABELS[product.status], tone: 'accent'};
    if (product.status === ProductStatus.DRAFT)     return {label: PRODUCT_STATUS_LABELS[product.status], tone: 'light'};
    return {label: PRODUCT_STATUS_LABELS[product.status], tone: 'muted'};
};

// ─── PAGINACIÓN ────────────────────────────────────────────────────────────────

// "Mostrando 1–20 de 248"
export const describeRange = (page: number, pageSize: number, total: number): string =>
{
    if (total === 0) return 'Sin resultados';
    const first = (page - 1) * pageSize + 1;
    const last  = Math.min(page * pageSize, total);
    return `Mostrando ${first}–${last} de ${total}`;
};

// [1, 2, 3, '…', 42]: primera, última y las vecinas de la actual
export const buildPageList = (currentPage: number, totalPages: number): (number | 'gap')[] =>
{
    const visiblePages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
    if (currentPage <= 3) [2, 3].forEach(page => visiblePages.add(page));
    if (currentPage >= totalPages - 2) [totalPages - 1, totalPages - 2].forEach(page => visiblePages.add(page));

    const sortedPages = [...visiblePages].filter(page => page >= 1 && page <= totalPages).sort((first, second) => first - second);
    return sortedPages.flatMap((page, position) =>
        position > 0 && page - sortedPages[position - 1] > 1 ? ['gap' as const, page] : [page]);
};
