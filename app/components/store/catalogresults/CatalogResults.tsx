'use client';

import Link from 'next/link';
import {type MouseEvent, useEffect, useState} from 'react';
import ProductCard from '@/app/components/product/productcard/ProductCard';
import ProductRow from '@/app/components/product/productrow/ProductRow';
import {NETWORK_API_ERROR, toApiError} from '@/app/interfaces/api-error';
import type {Paginated, ProductCard as ProductCardData} from '@/app/interfaces/interfaces';
import {trackSelectItem, trackViewItemList, type ProductList} from '@/lib/analytics/track';
import {buildCatalogHref, buildProductsApiPath, CATALOG_PAGE_SIZE, type CatalogState} from '@/lib/catalog-query.util';
import {API_BASE_URL} from '@/lib/constants';
import {notifyApiError} from '@/lib/notify';
import styles from './catalogresults.module.css';

interface CatalogResultsProps
{
    basePath:        string;
    productList:     ProductList;   // para analítica: catálogo, una categoría o la búsqueda
    categorySlug?:   string;
    state:           CatalogState;
    initialProducts: ProductCardData[];
    loadedPages:     number;
    total:           number;
}

// Grilla o lista con "Cargar más": sin JavaScript el botón es un enlace a la página siguiente
const CatalogResults = ({basePath, productList, categorySlug, state, initialProducts, loadedPages, total}: CatalogResultsProps) =>
{
    const [products, setProducts]       = useState(initialProducts);
    const [pagesShown, setPagesShown]   = useState(loadedPages);
    const [isLoading, setIsLoading]     = useState(false);

    const hasMore      = products.length < total;
    const nextPageHref = buildCatalogHref(basePath, {...state, page: pagesShown + 1});
    const progress     = total > 0 ? Math.min(100, Math.round((products.length / total) * 100)) : 0;

    // La lista se monta de nuevo al cambiar filtros (key en CatalogView): cada montaje es una vista nueva
    useEffect(() => { trackViewItemList(initialProducts, productList); }, [initialProducts, productList]);

    // Un solo listener para todas las tarjetas: la tarjeta no necesita saber de analítica
    const handleProductClick = (clickEvent: MouseEvent<HTMLUListElement>) =>
    {
        const productLink = (clickEvent.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="/producto/"]');
        if (!productLink) return;
        const productIndex = products.findIndex(product => productLink.pathname === `/producto/${product.slug}`);
        if (productIndex >= 0) trackSelectItem(products[productIndex], productList, productIndex);
    };

    const handleLoadMore = async (clickEvent: MouseEvent<HTMLAnchorElement>) =>
    {
        clickEvent.preventDefault();
        if (isLoading) return;

        setIsLoading(true);
        try
        {
            const nextPage = pagesShown + 1;
            const response = await fetch(`${API_BASE_URL}/${buildProductsApiPath(state, categorySlug, {page: nextPage, limit: CATALOG_PAGE_SIZE})}`);
            const body     = await response.json() as unknown;
            if (!response.ok)
            {
                notifyApiError(toApiError(body, response.status));
                return;
            }
            const nextProducts = (body as Paginated<ProductCardData>).data;

            // Sin duplicados por si el catálogo cambió entre páginas
            const newProducts = nextProducts.filter(product => !products.some(shownProduct => shownProduct.id === product.id));
            setProducts([...products, ...newProducts]);
            trackViewItemList(newProducts, productList, products.length);
            setPagesShown(nextPage);
            // La URL recuerda cuántas páginas se ven: al volver atrás o recargar se conserva la lista
            window.history.replaceState(null, '', buildCatalogHref(basePath, {...state, page: nextPage}));
        }
        catch (requestError)
        {
            notifyApiError(requestError instanceof TypeError ? NETWORK_API_ERROR : toApiError(requestError));
        }
        finally
        {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.results}>
            {state.view === 'list'
                ? (
                    <ul className={styles.list} onClickCapture={handleProductClick}>
                        {products.map((product, productIndex) => <li key={product.id}><ProductRow product={product} isPreload={productIndex === 0}/></li>)}
                    </ul>
                )
                : (
                    <ul className={styles.grid} onClickCapture={handleProductClick}>
                        {products.map((product, productIndex) => <li key={product.id}><ProductCard product={product} isPreload={productIndex === 0}/></li>)}
                    </ul>
                )}

            <div className={styles.pagination}>
                <p className={styles.counter} aria-live="polite">Mostrando {products.length} de {total} {total === 1 ? 'producto' : 'productos'}</p>
                <div className={styles.progress} aria-hidden="true">
                    <span className={styles.progressBar} style={{width: `${progress}%`}}/>
                </div>
                {hasMore && (
                    <Link href={nextPageHref} className={styles.loadMore} onClick={handleLoadMore} aria-disabled={isLoading} scroll={false}>
                        {isLoading ? 'Cargando...' : 'Cargar más productos'}
                    </Link>
                )}
            </div>
        </div>
    );
};

export default CatalogResults;
