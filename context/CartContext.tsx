'use client';

import {createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode} from 'react';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {CART_STORAGE_KEY} from '@/lib/constants';
import {createLocalStore} from '@/lib/localStore';
import {addCartItem, countCartUnits, estimateCartTotal, removeCartItem, toCartItem, updateCartItemQuantity, type CartItem} from '@/lib/cart.util';

interface CartContextType
{
    cartItems:      CartItem[];
    unitCount:      number;
    estimatedTotal: number;
    isDrawerOpen:   boolean;
    addProduct:     (product: ProductCard, quantity: number) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    removeProduct:  (productId: string) => void;
    clearCart:      () => void;
    openDrawer:     () => void;
    closeDrawer:    () => void;
}

const EMPTY_CART: CartItem[] = [];

// Persistido en localStorage y sincronizado entre pestañas
const cartStore = createLocalStore<CartItem[]>(CART_STORAGE_KEY, EMPTY_CART);

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({children}: {children: ReactNode})
{
    const cartItems = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const addProduct = useCallback((product: ProductCard, quantity: number) =>
        cartStore.set(addCartItem(cartStore.getSnapshot(), toCartItem(product, quantity))), []);

    const updateQuantity = useCallback((productId: string, quantity: number) =>
        cartStore.set(updateCartItemQuantity(cartStore.getSnapshot(), productId, quantity)), []);

    const removeProduct = useCallback((productId: string) =>
        cartStore.set(removeCartItem(cartStore.getSnapshot(), productId)), []);

    const clearCart   = useCallback(() => cartStore.clear(), []);
    const openDrawer  = useCallback(() => setIsDrawerOpen(true), []);
    const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

    const cartSummary = useMemo(() => ({
        unitCount:      countCartUnits(cartItems),
        estimatedTotal: estimateCartTotal(cartItems),
    }), [cartItems]);

    return (
        <CartContext.Provider value={{
            cartItems,
            ...cartSummary,
            isDrawerOpen,
            addProduct,
            updateQuantity,
            removeProduct,
            clearCart,
            openDrawer,
            closeDrawer,
        }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart(): CartContextType
{
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart debe usarse dentro de CartProvider');
    return context;
}
