'use client';

import {useCallback, useEffect, useMemo, useRef} from 'react';
import type {ApiError} from '@/app/interfaces/api-error';
import type {OrderQuote, QuotedLine} from '@/app/interfaces/interfaces';
import {useCart} from '@/context/CartContext';
import {useDebounce} from '@/hooks/useDebounce';
import {useFetch} from '@/hooks/useFetch';
import {notify, notifyApiError} from '@/lib/notify';
import {toOrderItems} from '@/lib/cart.util';

const QUOTE_DEBOUNCE_MS = 400;

// Stock que cambió desde que se agregó: el carrito se ajusta solo y lo avisa (skill error-codes)
export const useCartErrorHandler = () =>
{
    const {cartItems, updateQuantity, removeProduct} = useCart();

    return useCallback((apiError: ApiError) =>
    {
        const productId   = apiError.details?.productId;
        const productName = cartItems.find(cartItem => cartItem.productId === productId)?.name ?? 'Un producto';

        if (apiError.code === 'STOCK_001' && typeof productId === 'string')
        {
            updateQuantity(productId, Number(apiError.details?.available ?? 1));
            notify.warning(`${productName}: ajustamos la cantidad`, apiError.message);
            return;
        }
        if (apiError.code === 'STOCK_002' && typeof productId === 'string')
        {
            removeProduct(productId);
            notify.warning(`${productName} se agotó`, 'Lo quitamos del carrito. Escríbenos y te avisamos cuando llegue.');
            return;
        }
        notifyApiError(apiError);
    }, [cartItems, updateQuantity, removeProduct]);
};

// Cotiza el carrito en el servidor (precios y stock vigentes) cada vez que cambia, con un respiro
// para no pedir en cada clic del +. Mientras no llega, el carrito muestra lo calculado en el navegador.
export const useCartQuote = (isActive: boolean) =>
{
    const {cartItems}     = useCart();
    const handleCartError = useCartErrorHandler();
    const itemsKey        = JSON.stringify(toOrderItems(cartItems));
    const debouncedKey    = useDebounce(itemsKey, QUOTE_DEBOUNCE_MS);
    const {data, error, isLoading, execute} = useFetch<OrderQuote>('whatsapp-order/quote', {method: 'POST', auth: false, immediate: false});

    // El manejador cambia con el carrito; el ref evita avisar dos veces el mismo error
    const errorHandlerRef = useRef(handleCartError);
    useEffect(() => { errorHandlerRef.current = handleCartError; });

    useEffect(() =>
    {
        const orderItems = JSON.parse(debouncedKey) as ReturnType<typeof toOrderItems>;
        if (isActive && orderItems.length > 0) void execute({body: {items: orderItems}});
    }, [debouncedKey, isActive, execute]);

    useEffect(() =>
    {
        if (error) errorHandlerRef.current(error);
    }, [error]);

    // Solo vale la cotización que corresponde al carrito actual (no una de hace dos clics)
    const quotedLineById = useMemo(() =>
    {
        const isCurrent = data !== null && debouncedKey === itemsKey
            && data.lines.every(quotedLine => cartItems.some(cartItem => cartItem.productId === quotedLine.productId && cartItem.quantity === quotedLine.quantity));
        return new Map<string, QuotedLine>(isCurrent ? data.lines.map(quotedLine => [quotedLine.productId, quotedLine]) : []);
    }, [data, debouncedKey, itemsKey, cartItems]);

    return {quotedLineById, isQuoting: isLoading || debouncedKey !== itemsKey};
};
