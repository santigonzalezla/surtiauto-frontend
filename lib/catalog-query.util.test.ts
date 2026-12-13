import {buildCatalogHref, buildFacetsApiPath, buildListingPath, buildProductsApiPath, countActiveFilters, EMPTY_CATALOG_STATE, parseCatalogState, toggleListValue, withFilterChange} from './catalog-query.util';
import {buildPriceTierRanges} from './price-tier.util';

describe('estado del catálogo en la URL', () =>
{
    it('lee marcas repetidas, atributos, precio, interruptores, orden, vista y página', () =>
    {
        const catalogState = parseCatalogState({
            marca:    ['Michelin', 'Pirelli', 'Michelin'],
            atributo: ['ancho:205', 'rin:16', 'roto'],
            min:      '200000',
            max:      '450000',
            stock:    '1',
            volumen:  '1',
            orden:    'menor-precio',
            vista:    'lista',
            pagina:   '2',
        });

        expect(catalogState).toEqual({
            searchTerm:    undefined,
            brands:        ['Michelin', 'Pirelli'],
            attributes:    {ancho: '205', rin: '16'},
            minPrice:      200_000,
            maxPrice:      450_000,
            isInStockOnly: true,
            isVolumeOnly:  true,
            sort:          'menor-precio',
            view:          'list',
            page:          2,
        });
    });

    it('ignora valores inválidos y usa los valores por defecto', () =>
    {
        expect(parseCatalogState({min: '-5', max: 'mucho', orden: 'hackeado', pagina: '0', vista: 'tabla'})).toEqual(EMPTY_CATALOG_STATE);
    });

    it('arma la URL sin los valores por defecto y vuelve a leerla igual', () =>
    {
        const catalogState = {...EMPTY_CATALOG_STATE, brands: ['Michelin'], attributes: {rin: '16'}, isVolumeOnly: true, view: 'list' as const};
        const catalogHref  = buildCatalogHref('/categoria/llantas', catalogState);

        expect(catalogHref).toBe('/categoria/llantas?marca=Michelin&atributo=rin%3A16&volumen=1&vista=lista');
        expect(buildCatalogHref('/catalogo', EMPTY_CATALOG_STATE)).toBe('/catalogo');
        expect(parseCatalogState(Object.fromEntries(new URL(catalogHref, 'https://surtiauto.test').searchParams))).toEqual(catalogState);
    });

    it('traduce el estado a la query de la API', () =>
    {
        const catalogState = {...EMPTY_CATALOG_STATE, brands: ['Michelin', 'Pirelli'], attributes: {ancho: '205'}, minPrice: 1000, isInStockOnly: true, sort: 'mayor-precio' as const};

        expect(buildProductsApiPath(catalogState, 'llantas', {page: 2, limit: 24}))
            .toBe('product?category=llantas&brand=Michelin%2CPirelli&attributes=ancho%3A205&minPrice=1000&inStock=true&sort=price-desc&page=2&limit=24');
        expect(buildFacetsApiPath(EMPTY_CATALOG_STATE, undefined)).toBe('product/facets');
    });

    it('cuenta los filtros activos y vuelve a la página 1 al cambiar uno', () =>
    {
        const catalogState = {...EMPTY_CATALOG_STATE, brands: ['Michelin'], minPrice: 1000, maxPrice: 5000, page: 3};

        expect(countActiveFilters(catalogState)).toBe(2);
        expect(withFilterChange(catalogState, {isVolumeOnly: true}).page).toBe(1);
        expect(toggleListValue(['Michelin'], 'Pirelli')).toEqual(['Michelin', 'Pirelli']);
        expect(toggleListValue(['Michelin', 'Pirelli'], 'Michelin')).toEqual(['Pirelli']);
    });
});

describe('escalas como rangos', () =>
{
    it('arma los rangos desde 1 unidad y resalta la última', () =>
    {
        expect(buildPriceTierRanges(320_000, [{minQuantity: 12, unitPrice: 269_000}, {minQuantity: 4, unitPrice: 299_000}, {minQuantity: 8, unitPrice: 284_000}])).toEqual([
            {label: '1–3 u',  minQuantity: 1, unitPrice: 320_000, isBest: false},
            {label: '4–7 u',  minQuantity: 4, unitPrice: 299_000, isBest: false},
            {label: '8–11 u', minQuantity: 8, unitPrice: 284_000, isBest: false},
            {label: '12+ u',  minQuantity: 12, unitPrice: 269_000, isBest: true},
        ]);
    });

    it('sin escalas no hay rangos y un rango de una sola unidad no lleva guion', () =>
    {
        expect(buildPriceTierRanges(10_000, [])).toEqual([]);
        expect(buildPriceTierRanges(10_000, [{minQuantity: 2, unitPrice: 9_000}])).toEqual([
            {label: '1 u',  minQuantity: 1, unitPrice: 10_000, isBest: false},
            {label: '2+ u', minQuantity: 2, unitPrice: 9_000,  isBest: true},
        ]);
    });
});

describe('búsqueda en el listado', () =>
{
    it('limpia el texto y descarta búsquedas de una letra', () =>
    {
        expect(parseCatalogState({q: '  filtro   aceite '}).searchTerm).toBe('filtro aceite');
        expect(parseCatalogState({q: 'a'}).searchTerm).toBeUndefined();
        expect(parseCatalogState({q: 'x'.repeat(200)}).searchTerm).toHaveLength(80);
    });

    it('lleva la búsqueda a la URL y a la API', () =>
    {
        const catalogState = {...EMPTY_CATALOG_STATE, searchTerm: 'filtro bosch', isInStockOnly: true};
        expect(buildCatalogHref('/buscar', catalogState)).toBe('/buscar?q=filtro+bosch&stock=1');
        expect(buildFacetsApiPath(catalogState, 'filtros')).toBe('product/facets?search=filtro+bosch&category=filtros&inStock=true');
        expect(countActiveFilters(catalogState)).toBe(1);
    });

    it('elige la ruta del listado: categoría, búsqueda o catálogo', () =>
    {
        expect(buildListingPath('llantas', 'michelin')).toBe('/categoria/llantas');
        expect(buildListingPath(undefined, 'michelin')).toBe('/buscar');
        expect(buildListingPath(undefined, undefined)).toBe('/catalogo');
    });
});
