import {describe, expect, it} from 'vitest';
import {AttributeType, ProductStatus} from '@/app/interfaces/enums';
import {buildProductForm, buildProductPayload, describeTierDiscount, keepDigits, suggestNextTier, validateProductForm, validateTiers} from './admin-product-form.util';

const requiredAttribute = {
    id: 'attr-ancho', categoryId: 'cat', name: 'Ancho', key: 'ancho', type: AttributeType.NUMBER, unit: 'mm', options: [], isRequired: true, isFilterable: true, sortOrder: 0,
};

const validForm = () => ({
    ...buildProductForm(null, 'cat'),
    name: 'Llanta Michelin Primacy 4', brand: 'Michelin', sku: 'll-205-mic', basePrice: '320000', stock: '148',
    shortDescription: 'Llanta para ciudad con buen agarre en lluvia.',
    tiers: [{minQuantity: '4', unitPrice: '299000'}, {minQuantity: '8', unitPrice: '284000'}],
});

describe('admin-product-form.util', () =>
{
    it('marca la escala que rompe la regla, no solo el formulario', () =>
    {
        expect(validateTiers('320000', [{minQuantity: '4', unitPrice: '299000'}, {minQuantity: '3', unitPrice: '280000'}])).toEqual({1: 'Debe empezar desde 5 unidades.'});
        expect(validateTiers('320000', [{minQuantity: '4', unitPrice: '330000'}])).toEqual({0: 'Debe costar menos que la escala anterior.'});
        expect(validateTiers('320000', [{minQuantity: '1', unitPrice: '300000'}])).toEqual({0: 'Debe empezar desde 2 unidades.'});
    });

    it('publicar exige foto y atributos obligatorios; un borrador no', () =>
    {
        expect(validateProductForm(validForm(), [requiredAttribute], 0)).toEqual({});
        const errors = validateProductForm({...validForm(), status: ProductStatus.PUBLISHED}, [requiredAttribute], 0);
        expect(errors.images).toBeDefined();
        expect(errors['attribute-attr-ancho']).toBe('Ancho es obligatorio para publicar.');
    });

    it('arma el payload con números, SKU en mayúsculas y atributos vacíos para borrarlos', () =>
    {
        const payload = buildProductPayload(validForm(), [requiredAttribute]);
        expect(payload).toMatchObject({sku: 'LL-205-MIC', basePrice: 320_000, stock: 148, compareAtPrice: undefined});
        expect(payload.priceTiers).toEqual([{minQuantity: 4, unitPrice: 299_000}, {minQuantity: 8, unitPrice: 284_000}]);
        expect(payload.attributeValues).toEqual([{categoryAttributeId: 'attr-ancho', value: ''}]);
    });

    it('ayuda a escribir precios y sugiere la siguiente escala', () =>
    {
        expect(keepDigits('$ 320.000')).toBe('320000');
        expect(describeTierDiscount('320000', '299000')).toBe('−6,6%');
        expect(describeTierDiscount('320000', '330000')).toBeNull();
        expect(suggestNextTier(validForm())).toEqual({minQuantity: '16', unitPrice: '269800'});
    });
});
