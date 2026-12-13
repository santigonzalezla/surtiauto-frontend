'use client';

import {useMemo, useSyncExternalStore} from 'react';
import {useCart} from '@/context/CartContext';
import {useCartQuote} from '@/hooks/useCartQuote';
import {buildCartLineView, findClosestNextTier, summarizeCart} from '@/lib/cart.util';

const subscribeToNothing = () => () => undefined;

// El carrito vive en localStorage: en el servidor (y en el primer render) está vacío.
// Con esto el carrito no muestra "vacío" un instante antes de leer lo guardado.
export const useIsHydrated = (): boolean => useSyncExternalStore(subscribeToNothing, () => true, () => false);

// Lo que pintan el drawer y la página: líneas, resumen y la escala más cercana
export const useCartView = (isActive: boolean) =>
{
    const {cartItems}                 = useCart();
    const isHydrated                  = useIsHydrated();
    const {quotedLineById, isQuoting} = useCartQuote(isActive);

    return useMemo(() =>
    {
        const cartLineViews = cartItems.map(cartItem => buildCartLineView(cartItem, quotedLineById.get(cartItem.productId)));
        return {
            cartLineViews,
            summary: summarizeCart(cartLineViews),
            nudge:   findClosestNextTier(cartLineViews),
            isQuoting,
            isHydrated,
        };
    }, [cartItems, quotedLineById, isQuoting, isHydrated]);
};
