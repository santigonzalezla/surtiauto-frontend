import {describe, expect, it} from 'vitest';
import {ProductStatus} from '@/app/interfaces/enums';
import {
    buildPageList, buildProductListHref, buildProductListUrl, describeCatalog, describeRange, describeTiers, productStatusPill, readProductListFilters,
} from './admin-products.util';

describe('admin-products.util', () =>
{
    it('lee los filtros de la URL e ignora valores raros', () =>
    {
        const filters = readProductListFilters(new URLSearchParams('buscar=filtro&categoria=llantas&estado=inventado&pagina=-2'));
        expect(filters).toEqual({search: 'filtro', category: 'llantas', status: 'all', page: 1});
    });

    it('cambiar un filtro vuelve a la página 1 y no deja parámetros por defecto', () =>
    {
        const filters = {search: 'aceite', category: '', status: 'all' as const, page: 3};
        expect(buildProductListHref(filters, {category: 'baterias'})).toBe('/admin/productos?buscar=aceite&categoria=baterias');
        expect(buildProductListHref(filters, {page: 4})).toBe('/admin/productos?buscar=aceite&pagina=4');
        expect(buildProductListHref({...filters, search: ''}, {})).toBe('/admin/productos');
    });

    it('traduce el estado al filtro de la API', () =>
    {
        expect(buildProductListUrl({search: '', category: 'llantas', status: 'out-of-stock', page: 2}))
            .toBe('admin/product?page=2&limit=20&sort=newest&outOfStock=true&category=llantas');
    });

    it('resume escalas, catálogo y estado', () =>
    {
        expect(describeTiers({basePrice: 320_000, priceTiers: [{minQuantity: 4, unitPrice: 299_000}, {minQuantity: 12, unitPrice: 269_000}]})).toBe('2 escalas · hasta −16%');
        expect(describeTiers({basePrice: 320_000, priceTiers: []})).toBeNull();
        expect(describeCatalog({total: 248, published: 230, drafts: 12, archived: 6, outOfStock: 7, inTrash: 2})).toBe('248 productos · 7 sin stock · 12 borradores');
        expect(productStatusPill({status: ProductStatus.PUBLISHED, stock: 0})).toEqual({label: 'Sin stock', tone: 'danger'});
    });

    it('pagina con huecos alrededor de la página actual', () =>
    {
        expect(buildPageList(1, 42)).toEqual([1, 2, 3, 'gap', 42]);
        expect(buildPageList(20, 42)).toEqual([1, 'gap', 19, 20, 21, 'gap', 42]);
        expect(buildPageList(2, 3)).toEqual([1, 2, 3]);
        expect(describeRange(1, 20, 248)).toBe('Mostrando 1–20 de 248');
    });
});
