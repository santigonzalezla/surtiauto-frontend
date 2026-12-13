import {describe, expect, it} from 'vitest';
import {AttributeType} from '@/app/interfaces/enums';
import type {Fitment, ProductAttribute} from '@/app/interfaces/interfaces';
import {buildSpecRows, countFitmentModels, formatAttributeValue, formatFitment} from './product-detail.util';
import {buildPriceTierRanges, findActiveRangeIndex} from './price-tier.util';

const buildAttribute = (overrides: Partial<ProductAttribute>): ProductAttribute => ({
    categoryAttributeId: 'attribute-id',
    key:                 'ancho',
    name:                'Ancho',
    type:                AttributeType.NUMBER,
    unit:                'mm',
    options:             [],
    isRequired:          true,
    value:               '205',
    ...overrides,
});

const buildFitment = (overrides: Partial<Fitment>): Fitment => ({make: 'Mazda', model: '3', yearFrom: 2015, yearTo: 2020, engine: null, position: null, ...overrides});

describe('ficha de producto', () =>
{
    it('formatea atributos con unidad, booleanos y vacíos', () =>
    {
        expect(formatAttributeValue(buildAttribute({}))).toBe('205 mm');
        expect(formatAttributeValue(buildAttribute({type: AttributeType.BOOLEAN, unit: null, value: 'true'}))).toBe('Sí');
        expect(formatAttributeValue(buildAttribute({value: '  '}))).toBeNull();
    });

    it('arma la tabla con los atributos con valor y los códigos al final', () =>
    {
        const specRows = buildSpecRows({
            attributes: [buildAttribute({}), buildAttribute({key: 'rin', name: 'Rin', value: null})],
            sku:        'LLA-185',
            reference:  'P4-205',
            gtin:       null,
        });

        expect(specRows).toEqual([
            {label: 'Ancho',      value: '205 mm'},
            {label: 'Referencia', value: 'P4-205',  isCode: true},
            {label: 'SKU',        value: 'LLA-185', isCode: true},
        ]);
    });

    it('describe la compatibilidad y cuenta modelos sin repetir', () =>
    {
        expect(formatFitment(buildFitment({}))).toBe('Mazda 3 · 2015–2020');
        expect(formatFitment(buildFitment({yearFrom: 2018, yearTo: 2018}))).toBe('Mazda 3 · 2018');
        expect(countFitmentModels([buildFitment({}), buildFitment({yearFrom: 2021, yearTo: 2023}), buildFitment({make: 'Kia', model: 'Cerato'})])).toBe(2);
    });

    it('encuentra el rango de escala que aplica a la cantidad', () =>
    {
        const priceTierRanges = buildPriceTierRanges(320_000, [{minQuantity: 4, unitPrice: 299_000}, {minQuantity: 8, unitPrice: 284_000}]);
        expect(findActiveRangeIndex(priceTierRanges, 1)).toBe(0);
        expect(findActiveRangeIndex(priceTierRanges, 5)).toBe(1);
        expect(findActiveRangeIndex(priceTierRanges, 30)).toBe(2);
    });
});
