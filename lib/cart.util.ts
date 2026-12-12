import type {PriceTier, ProductCard} from '@/app/interfaces/interfaces';
import {calculatePriceTierState} from './price-tier.util';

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
