'use client';

import {useCallback, useEffect, useRef} from 'react';
import type {CreatedOrder} from '@/app/interfaces/interfaces';
import {useCart} from '@/context/CartContext';
import {useCartErrorHandler} from '@/hooks/useCartQuote';
import {useFetch} from '@/hooks/useFetch';
import {toOrderItems} from '@/lib/cart.util';
import {formatCOP} from '@/lib/format';
import {notifyEvent} from '@/lib/notify';

// "Pedir por WhatsApp": registra el pedido (el backend recalcula precios y arma el mensaje)
// y abre el chat. La pestaña se abre antes de esperar la respuesta: si se abre después,
// Safari y los bloqueadores la tratan como ventana emergente y no la muestran.
export const useWhatsAppOrder = () =>
{
    const {cartItems, clearCart, closeDrawer} = useCart();
    const handleCartError = useCartErrorHandler();
    const {error, isLoading, execute} = useFetch<CreatedOrder>('whatsapp-order', {method: 'POST', auth: false, immediate: false});

    // Stock o producto que cambió: el carrito se ajusta y lo avisa
    const errorHandlerRef = useRef(handleCartError);
    useEffect(() => { errorHandlerRef.current = handleCartError; });
    useEffect(() =>
    {
        if (error) errorHandlerRef.current(error);
    }, [error]);

    const submitOrder = useCallback(async (customerNote?: string) =>
    {
        if (cartItems.length === 0) return;

        const chatWindow   = window.open('', '_blank');
        const trimmedNote  = customerNote?.trim();
        const createdOrder = await execute({body: {items: toOrderItems(cartItems), ...(trimmedNote && {customerNote: trimmedNote})}});

        if (!createdOrder)
        {
            chatWindow?.close();
            return;
        }

        if (chatWindow) chatWindow.location.href = createdOrder.whatsappUrl;
        else window.location.href = createdOrder.whatsappUrl;

        clearCart();
        closeDrawer();
        notifyEvent({
            title:   `Pedido #SA-${createdOrder.orderNumber} listo`,
            tone:    'success',
            message: `Envía el mensaje en WhatsApp y te confirmamos disponibilidad y envío. Total estimado: ${formatCOP(createdOrder.total)}.`,
        }, 10_000);
    }, [cartItems, execute, clearCart, closeDrawer]);

    return {submitOrder, isSubmitting: isLoading};
};
