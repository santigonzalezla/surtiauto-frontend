'use client';

import {useEffect, useState} from 'react';
import {useRouter, useSearchParams} from 'next/navigation';
import {ChevronDown, Plus, Search} from 'lucide-react';
import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import Pagination from '@/app/components/admin/pagination/Pagination';
import Button from '@/app/components/ui/button/Button';
import Chip from '@/app/components/ui/chip/Chip';
import ProductTable from './ProductTable';
import {useFetch} from '@/hooks/useFetch';
import {useDebounce} from '@/hooks/useDebounce';
import {notifyApiError} from '@/lib/notify';
import {
    PRODUCT_PAGE_SIZE, PRODUCT_STATUS_FILTERS, buildProductListHref, buildProductListUrl, describeCatalog, describeRange, readProductListFilters,
    type ProductStatusFilter,
} from '@/lib/admin-products.util';
import type {AdminProductCard, Category, Paginated, ProductCatalogSummary} from '@/app/interfaces/interfaces';
import styles from './productscatalog.module.css';

// Lista de productos del panel: búsqueda, categoría y estado viven en la URL
const ProductsCatalog = () =>
{
    const router       = useRouter();
    const searchParams = useSearchParams();
    const filters      = readProductListFilters(new URLSearchParams(searchParams.toString()));

    const [searchText, setSearchText] = useState(filters.search);
    const debouncedSearch             = useDebounce(searchText, 350);

    const {data: productPage, isLoading, error: listError} = useFetch<Paginated<AdminProductCard>>(buildProductListUrl(filters));
    const {data: summary}    = useFetch<ProductCatalogSummary>('admin/product/summary');
    const {data: categories} = useFetch<Category[]>('category/admin');

    // La búsqueda se escribe en la URL un momento después de dejar de teclear
    useEffect(() =>
    {
        if (debouncedSearch.trim() === filters.search) return;
        router.replace(buildProductListHref(filters, {search: debouncedSearch}), {scroll: false});
    }, [debouncedSearch, filters, router]);

    useEffect(() => { if (listError) notifyApiError(listError); }, [listError]);

    const products   = productPage?.data ?? [];
    const total      = productPage?.total ?? 0;
    const totalPages = Math.max(Math.ceil(total / PRODUCT_PAGE_SIZE), 1);
    const hasFilters = Boolean(filters.search || filters.category || filters.status !== 'all');

    return (
        <div className={styles.page}>
            <PageHeader
                title="Productos"
                subtitle={summary ? describeCatalog(summary) : ' '}
                actions={<Button href="/admin/productos/nuevo" icon={<Plus/>}>Nuevo producto</Button>}
            />

            <div className={styles.filters}>
                <label className={styles.search}>
                    <Search aria-hidden="true"/>
                    <span className="visually-hidden">Buscar productos</span>
                    <input
                        type="search"
                        value={searchText}
                        onChange={event => setSearchText(event.target.value)}
                        placeholder="Buscar por nombre, SKU o referencia"
                        maxLength={80}
                    />
                </label>

                <nav className={styles.chips} aria-label="Categorías">
                    <Chip label="Todas" href={buildProductListHref(filters, {category: ''})} isSelected={!filters.category}/>
                    {(categories ?? []).map(category => (
                        <Chip key={category.id} label={category.name} href={buildProductListHref(filters, {category: category.slug})} isSelected={filters.category === category.slug}/>
                    ))}
                </nav>

                <label className={styles.status}>
                    <span className="visually-hidden">Estado</span>
                    <select
                        value={filters.status}
                        onChange={event => router.replace(buildProductListHref(filters, {status: event.target.value as ProductStatusFilter}), {scroll: false})}
                    >
                        {PRODUCT_STATUS_FILTERS.map(statusFilter => (
                            <option key={statusFilter.value} value={statusFilter.value}>
                                {statusFilter.label}{summary && statusFilter.value === 'trash' ? ` (${summary.inTrash})` : ''}
                            </option>
                        ))}
                    </select>
                    <ChevronDown aria-hidden="true"/>
                </label>
            </div>

            {isLoading && products.length === 0 ? (
                <p className={styles.state}>Cargando productos…</p>
            ) : listError && products.length === 0 ? (
                <p className={styles.state}>No pudimos cargar los productos. Recarga la página en unos segundos.</p>
            ) : products.length === 0 ? (
                <p className={styles.state}>{hasFilters ? 'Ningún producto coincide con estos filtros.' : 'Todavía no hay productos. Crea el primero con “Nuevo producto”.'}</p>
            ) : (
                <>
                    <ProductTable products={products}/>
                    <Pagination
                        currentPage={filters.page}
                        totalPages={totalPages}
                        buildHref={page => buildProductListHref(filters, {page})}
                        summary={describeRange(filters.page, PRODUCT_PAGE_SIZE, total)}
                    />
                </>
            )}
        </div>
    );
};

export default ProductsCatalog;
