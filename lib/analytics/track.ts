'use client';

import {sendGTMEvent} from '@next/third-parties/google';
import type {ProductCard} from '@/app/interfaces/interfaces';
import type {CartItem} from '@/lib/cart.util';
import {cartItemToAnalyticsItem, describeQuantityChange, productToAnalyticsItem, sumItemsValue, type AnalyticsItem} from './analytics.util';

// ─── EVENTOS DE LA TIENDA ──────────────────────────────────────────────────────
// Único punto que escribe en el dataLayer. Sin consentimiento los eventos se quedan en la página:
// GTM solo dispara GA4 y Clarity cuando analytics_storage está concedido.

const CURRENCY = 'COP';

// GA4 recomienda vaciar `ecommerce` antes de cada evento: si no, se mezclan los ítems del anterior
const sendEcommerceEvent = (eventName: string, analyticsItems: AnalyticsItem[], extraFields: Record<string, unknown> = {}) =>
{
    if (typeof window === 'undefined') return;
    sendGTMEvent({ecommerce: null});
    sendGTMEvent({event: eventName, ecommerce: {currency: CURRENCY, value: sumItemsValue(analyticsItems), items: analyticsItems, ...extraFields}});
};

export interface ProductList
{
    listId:   string;   // "catalogo", "categoria-llantas", "busqueda"
    listName: string;   // "Catálogo", "Llantas", "Búsqueda"
}

const toListItems = (products: ProductCard[], productList: ProductList, firstIndex = 0): AnalyticsItem[] =>
    products.map((product, position) => ({
        ...productToAnalyticsItem(product),
        item_list_id:   productList.listId,
        item_list_name: productList.listName,
        index:          firstIndex + position,
    }));

export const trackViewItemList = (products: ProductCard[], productList: ProductList, firstIndex = 0) =>
{
    if (products.length === 0) return;
    sendEcommerceEvent('view_item_list', toListItems(products, productList, firstIndex), {item_list_id: productList.listId, item_list_name: productList.listName});
};

export const trackSelectItem = (product: ProductCard, productList: ProductList, index: number) =>
    sendEcommerceEvent('select_item', toListItems([product], productList, index), {item_list_id: productList.listId, item_list_name: productList.listName});

export const trackViewItem = (product: ProductCard) =>
    sendEcommerceEvent('view_item', [productToAnalyticsItem(product)]);

export const trackAddToCart = (product: ProductCard, quantity: number) =>
    sendEcommerceEvent('add_to_cart', [productToAnalyticsItem(product, quantity)]);

// Cambio de cantidad o línea quitada desde el carrito
export const trackCartQuantityChange = (cartItem: CartItem, nextQuantity: number) =>
{
    const quantityChange = describeQuantityChange(cartItem.quantity, nextQuantity);
    if (quantityChange) sendEcommerceEvent(quantityChange.event, [cartItemToAnalyticsItem(cartItem, quantityChange.quantity)]);
};

export const trackViewCart = (cartItems: CartItem[]) =>
{
    if (cartItems.length > 0) sendEcommerceEvent('view_cart', cartItems.map(cartItem => cartItemToAnalyticsItem(cartItem)));
};

// El pedido por WhatsApp es un lead, no una compra: la venta la confirma el admin y el backend envía el purchase
export const trackWhatsAppCheckout = (cartItems: CartItem[], orderNumber: number, total: number) =>
{
    const analyticsItems = cartItems.map(cartItem => cartItemToAnalyticsItem(cartItem));
    sendEcommerceEvent('begin_checkout', analyticsItems);
    sendGTMEvent({event: 'generate_lead', currency: CURRENCY, value: total, lead_source: 'whatsapp', order_number: `SA-${orderNumber}`});
};

export const trackSearch = (searchTerm: string, resultCount: number) =>
    sendGTMEvent({event: 'search', search_term: searchTerm, result_count: resultCount});

// Botones de WhatsApp que no son el pedido: flotante, ayuda de la ficha, banners
export const trackWhatsAppContact = (placement: string) =>
    sendGTMEvent({event: 'contact', method: 'whatsapp', placement, page_type: describePageType(window.location.pathname)});

export const trackWebVital = (metric: {name: string; value: number; rating: string; id: string}) =>
    sendGTMEvent({
        event:         'web_vitals',
        metric_name:   metric.name,
        metric_value:  Math.round(metric.name === 'CLS' ? metric.value * 1_000 : metric.value),
        metric_rating: metric.rating,
        metric_id:     metric.id,
    });

const describePageType = (pathname: string): string =>
{
    if (pathname === '/')                   return 'inicio';
    if (pathname.startsWith('/producto/'))  return 'producto';
    if (pathname.startsWith('/categoria/')) return 'categoria';
    if (pathname.startsWith('/catalogo'))   return 'catalogo';
    if (pathname.startsWith('/buscar'))     return 'busqueda';
    if (pathname.startsWith('/carrito'))    return 'carrito';
    return 'contenido';
};
