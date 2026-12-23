import {describe, expect, it} from 'vitest';
import type {ProductCard} from '@/app/interfaces/interfaces';
import type {CartItem} from '@/lib/cart.util';
import {cartItemToAnalyticsItem, describeQuantityChange, productToAnalyticsItem, readGaClientId, sumItemsValue, toConsentState} from './analytics.util';

const product = {
    id: 'product-1', slug: 'llanta', name: 'Llanta 205/55 R16', sku: 'LLA-205', brand: 'Michelin', shortDescription: '',
    basePrice: 365_000, compareAtPrice: null, stock: 20, isInStock: true, mainImage: null,
    priceTiers: [{minQuantity: 4, unitPrice: 299_000}], category: {slug: 'llantas', name: 'Llantas'},
} satisfies ProductCard;

const cartItem: CartItem = {
    productId: 'product-1', slug: 'llanta', name: 'Llanta 205/55 R16', sku: 'LLA-205', imageUrl: null,
    basePrice: 365_000, priceTiers: [{minQuantity: 4, unitPrice: 299_000}], stock: 20, quantity: 4,
};

describe('analytics.util', () =>
{
    it('arma el ítem de GA4 con el precio de la escala que aplica', () =>
    {
        expect(productToAnalyticsItem(product)).toEqual({item_id: 'LLA-205', item_name: 'Llanta 205/55 R16', item_brand: 'Michelin', item_category: 'Llantas', price: 365_000, quantity: 1});
        expect(productToAnalyticsItem(product, 4).price).toBe(299_000);
        expect(cartItemToAnalyticsItem(cartItem, 1)).toEqual({item_id: 'LLA-205', item_name: 'Llanta 205/55 R16', price: 299_000, quantity: 1});
        expect(sumItemsValue([cartItemToAnalyticsItem(cartItem)])).toBe(1_196_000);
    });

    it('convierte un cambio de cantidad en el evento que corresponde', () =>
    {
        expect(describeQuantityChange(2, 5)).toEqual({event: 'add_to_cart', quantity: 3});
        expect(describeQuantityChange(5, 1)).toEqual({event: 'remove_from_cart', quantity: 4});
        expect(describeQuantityChange(3, 3)).toBeNull();
    });

    it('lee las categorías aceptadas', () =>
    {
        expect(toConsentState(['necessary', 'analytics'])).toEqual({isAnalyticsGranted: true, isMarketingGranted: false});
        expect(toConsentState(['necessary'])).toEqual({isAnalyticsGranted: false, isMarketingGranted: false});
    });

    it('saca el client_id de la cookie _ga y descarta lo que no tenga ese formato', () =>
    {
        expect(readGaClientId('cc_cookie=abc; _ga=GA1.1.1234567890.1712345678; _gid=x')).toBe('1234567890.1712345678');
        expect(readGaClientId('_ga_ABC123=GS1.1.17; theme=dark')).toBeUndefined();
        expect(readGaClientId('_ga=GA1.1.<script>')).toBeUndefined();
        expect(readGaClientId('')).toBeUndefined();
    });
});
