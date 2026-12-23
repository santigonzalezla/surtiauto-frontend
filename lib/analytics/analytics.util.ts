import type {ProductCard} from '@/app/interfaces/interfaces';
import type {CartItem} from '@/lib/cart.util';
import {calculatePriceTierState} from '@/lib/price-tier.util';

// ─── ÍTEMS DE COMERCIO ELECTRÓNICO (formato GA4) ───────────────────────────────

export interface AnalyticsItem
{
    item_id:         string;
    item_name:       string;
    item_brand?:     string;
    item_category?:  string;
    item_list_id?:   string;
    item_list_name?: string;
    index?:          number;
    price:           number;
    quantity:        number;
}

export const productToAnalyticsItem = (product: ProductCard, quantity = 1): AnalyticsItem => ({
    item_id:       product.sku,
    item_name:     product.name,
    item_brand:    product.brand,
    item_category: product.category.name,
    price:         calculatePriceTierState(product.basePrice, product.priceTiers, quantity).unitPrice,
    quantity,
});

// El precio es el de la escala que aplica a esa cantidad: es lo que el cliente ve en el carrito
export const cartItemToAnalyticsItem = (cartItem: CartItem, quantity = cartItem.quantity): AnalyticsItem => ({
    item_id:   cartItem.sku,
    item_name: cartItem.name,
    price:     calculatePriceTierState(cartItem.basePrice, cartItem.priceTiers, cartItem.quantity).unitPrice,
    quantity,
});

export const sumItemsValue = (analyticsItems: AnalyticsItem[]): number =>
    analyticsItems.reduce((total, analyticsItem) => total + analyticsItem.price * analyticsItem.quantity, 0);

// Cambio de cantidad en el carrito: positivo es add_to_cart, negativo remove_from_cart, cero no se envía
export const describeQuantityChange = (previousQuantity: number, nextQuantity: number): {event: 'add_to_cart' | 'remove_from_cart'; quantity: number} | null =>
{
    const difference = nextQuantity - previousQuantity;
    if (difference === 0) return null;
    return {event: difference > 0 ? 'add_to_cart' : 'remove_from_cart', quantity: Math.abs(difference)};
};

// ─── CONSENTIMIENTO ────────────────────────────────────────────────────────────

export type ConsentValue = 'granted' | 'denied';

export interface ConsentState
{
    isAnalyticsGranted: boolean;
    isMarketingGranted: boolean;
}

export const toConsentState = (acceptedCategories: string[]): ConsentState => ({
    isAnalyticsGranted: acceptedCategories.includes('analytics'),
    isMarketingGranted: acceptedCategories.includes('marketing'),
});

export const toConsentValue = (isGranted: boolean): ConsentValue => (isGranted ? 'granted' : 'denied');

// client_id de GA4 desde la cookie _ga ("GA1.1.1234567890.1712345678" → "1234567890.1712345678").
// Solo existe si el usuario aceptó la analítica; el backend lo usa para enviar el purchase al confirmar la venta.
export const readGaClientId = (cookieHeader: string): string | undefined =>
{
    const gaCookie = cookieHeader.split(';').map(cookiePart => cookiePart.trim()).find(cookiePart => cookiePart.startsWith('_ga='));
    const match    = gaCookie?.match(/^_ga=GA\d\.\d\.(\d{5,20}\.\d{5,20})$/);
    return match?.[1];
};
