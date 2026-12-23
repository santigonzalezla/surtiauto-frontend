import type {PriceTier, ProductCard, QuotedLine} from '@/app/interfaces/interfaces';
import {buildPriceTierRanges, calculatePriceTierState, findActiveRangeIndex, findNextTier} from './price-tier.util';

// Lo que se guarda en localStorage: lo justo para pintar el carrito sin pedir nada a la API.
// El total real lo calcula el backend (whatsapp-order/quote) antes de enviar el pedido.
export interface CartItem
{
    productId:  string;
    slug:       string;
    name:       string;
    sku:        string;
    imageUrl:   string | null;
    basePrice:  number;
    priceTiers: PriceTier[];
    stock:      number;
    quantity:   number;
}

export const MAX_CART_QUANTITY = 999;

const clampQuantity = (quantity: number, stock: number): number =>
    Math.max(1, Math.min(Math.floor(quantity), stock, MAX_CART_QUANTITY));

export const toCartItem = (product: ProductCard, quantity: number): CartItem => ({
    productId:  product.id,
    slug:       product.slug,
    name:       product.name,
    sku:        product.sku,
    imageUrl:   product.mainImage?.url ?? null,
    basePrice:  product.basePrice,
    priceTiers: product.priceTiers,
    stock:      product.stock,
    quantity:   clampQuantity(quantity, product.stock),
});

// Si ya estaba, suma la cantidad (sin pasar del stock); si no, lo agrega al final
export const addCartItem = (cartItems: CartItem[], newItem: CartItem): CartItem[] =>
{
    const existingItem = cartItems.find(cartItem => cartItem.productId === newItem.productId);
    if (!existingItem) return [...cartItems, newItem];

    return cartItems.map(cartItem => cartItem.productId === newItem.productId
        ? {...newItem, quantity: clampQuantity(cartItem.quantity + newItem.quantity, newItem.stock)}
        : cartItem);
};

export const updateCartItemQuantity = (cartItems: CartItem[], productId: string, quantity: number): CartItem[] =>
    cartItems.map(cartItem => cartItem.productId === productId
        ? {...cartItem, quantity: clampQuantity(quantity, cartItem.stock)}
        : cartItem);

export const removeCartItem = (cartItems: CartItem[], productId: string): CartItem[] =>
    cartItems.filter(cartItem => cartItem.productId !== productId);

export const countCartUnits = (cartItems: CartItem[]): number =>
    cartItems.reduce((unitCount, cartItem) => unitCount + cartItem.quantity, 0);

// Total estimado con las escalas que el cliente ve; el definitivo es el de la cotización
export const estimateCartTotal = (cartItems: CartItem[]): number =>
    cartItems.reduce((cartTotal, cartItem) =>
        cartTotal + calculatePriceTierState(cartItem.basePrice, cartItem.priceTiers, cartItem.quantity).total, 0);

// ─── VISTA DEL CARRITO ─────────────────────────────────────────────────────────
// Lo que pinta cada línea. Si ya llegó la cotización del servidor, mandan sus precios;
// mientras tanto se usan las escalas guardadas en el carrito.

export interface CartLineView
{
    cartItem:   CartItem;
    unitPrice:  number;
    lineTotal:  number;
    baseTotal:  number;               // sin escala: precio de 1 unidad × cantidad
    rangeLabel: string | null;        // "4–7 u"; null si el producto no tiene escalas
    nextTier:   PriceTier | null;
    hasTiers:   boolean;
}

export const buildCartLineView = (cartItem: CartItem, quotedLine?: QuotedLine): CartLineView =>
{
    const priceTierRanges = buildPriceTierRanges(cartItem.basePrice, cartItem.priceTiers);
    const localUnitPrice  = calculatePriceTierState(cartItem.basePrice, cartItem.priceTiers, cartItem.quantity).unitPrice;
    const unitPrice       = quotedLine?.unitPrice ?? localUnitPrice;

    return {
        cartItem,
        unitPrice,
        lineTotal:  unitPrice * cartItem.quantity,
        baseTotal:  cartItem.basePrice * cartItem.quantity,
        rangeLabel: priceTierRanges[findActiveRangeIndex(priceTierRanges, cartItem.quantity)]?.label ?? null,
        nextTier:   quotedLine ? quotedLine.nextTier : findNextTier(cartItem.priceTiers, cartItem.quantity),
        hasTiers:   priceTierRanges.length > 0,
    };
};

export interface CartSummary
{
    unitCount: number;
    subtotal:  number;   // sin escalas
    savings:   number;   // lo que bajan las escalas
    total:     number;
}

export const summarizeCart = (cartLineViews: CartLineView[]): CartSummary =>
{
    const subtotal = cartLineViews.reduce((runningTotal, cartLineView) => runningTotal + cartLineView.baseTotal, 0);
    const total    = cartLineViews.reduce((runningTotal, cartLineView) => runningTotal + cartLineView.lineTotal, 0);
    return {unitCount: countCartUnits(cartLineViews.map(cartLineView => cartLineView.cartItem)), subtotal, savings: subtotal - total, total};
};

export interface NextTierNudge
{
    cartItem:      CartItem;
    missingUnits:  number;
    nextUnitPrice: number;
    extraSavings:  number;   // lo que se ahorra frente al precio actual al llegar a la escala
}

const toNudge = (cartLineView: CartLineView): NextTierNudge[] =>
{
    const {cartItem, nextTier, unitPrice} = cartLineView;
    if (!nextTier || nextTier.minQuantity > cartItem.stock) return [];

    return [{
        cartItem,
        missingUnits:  nextTier.minQuantity - cartItem.quantity,
        nextUnitPrice: nextTier.unitPrice,
        extraSavings:  (unitPrice - nextTier.unitPrice) * nextTier.minQuantity,
    }];
};

// La escala más cercana de alcanzar (y que el stock permite): el empujón del carrito
export const findClosestNextTier = (cartLineViews: CartLineView[]): NextTierNudge | null =>
    cartLineViews.flatMap(toNudge).toSorted((firstNudge, secondNudge) => firstNudge.missingUnits - secondNudge.missingUnits)[0] ?? null;

// Vista previa del mensaje (Figma "Así llega tu pedido"). El texto real lo arma el backend
// con sus precios al crear el pedido; aquí solo se muestra para que la persona sepa qué envía.
// Las líneas de {items} con el mismo formato del mensaje que arma el backend (whatsapp-message.util.ts)
export const buildOrderItemsText = (cartLineViews: CartLineView[], formatPrice: (amount: number) => string): string =>
    cartLineViews
        .map(cartLineView =>
            `• ${cartLineView.cartItem.quantity} x ${cartLineView.cartItem.name} (${cartLineView.cartItem.sku}) · ${formatPrice(cartLineView.unitPrice)} c/u = ${formatPrice(cartLineView.lineTotal)}`)
        .join('\n');

// Lo único que viaja al backend: el precio lo calcula él
export const toOrderItems = (cartItems: CartItem[]): {productId: string; quantity: number}[] =>
    cartItems.map(cartItem => ({productId: cartItem.productId, quantity: cartItem.quantity}));
