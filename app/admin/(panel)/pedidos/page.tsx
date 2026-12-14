import {Suspense} from 'react';
import type {Metadata} from 'next';
import OrdersInbox from '@/app/components/admin/orders/OrdersInbox';

export const metadata: Metadata = {title: 'Pedidos por WhatsApp'};

// useSearchParams (?pedido=… desde el dashboard) necesita un Suspense alrededor
export default function OrdersPage()
{
    return (
        <Suspense>
            <OrdersInbox/>
        </Suspense>
    );
}
