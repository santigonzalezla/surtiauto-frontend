import {WhatsAppOrderStatus} from '@/app/interfaces/enums';
import type {OrderInboxSummary, WhatsAppOrderLine, WhatsAppOrderSummary} from '@/app/interfaces/interfaces';

// ─── PESTAÑAS ──────────────────────────────────────────────────────────────────

export type OrderTab = 'pending' | 'confirmed' | 'cancelled' | 'all';

export const ORDER_TABS: {value: OrderTab; label: string; status: WhatsAppOrderStatus | null; countKey: keyof OrderInboxSummary}[] = [
    {value: 'pending',   label: 'Pendientes', status: WhatsAppOrderStatus.SENT,      countKey: 'pending'},
    {value: 'confirmed', label: 'Atendidos',  status: WhatsAppOrderStatus.CONFIRMED, countKey: 'confirmed'},
    {value: 'cancelled', label: 'Cancelados', status: WhatsAppOrderStatus.CANCELLED, countKey: 'cancelled'},
    {value: 'all',       label: 'Todos',      status: null,                          countKey: 'total'},
];

export const ORDER_PAGE_SIZE = 30;

// "admin/whatsapp-order?status=SENT&page=1&limit=30"
export const buildOrdersUrl = (tab: OrderTab, page: number): string =>
{
    const status = ORDER_TABS.find(orderTab => orderTab.value === tab)?.status;
    const query  = new URLSearchParams({page: String(page), limit: String(ORDER_PAGE_SIZE)});
    if (status) query.set('status', status);
    return `admin/whatsapp-order?${query.toString()}`;
};

// ─── TEXTOS ────────────────────────────────────────────────────────────────────

// Mismo formato del mensaje de WhatsApp, para buscar el chat por número
export const formatOrderNumber = (numId: number): string => `#SA-${numId}`;

export const describeCustomer = (order: Pick<WhatsAppOrderSummary, 'customerName'>): string =>
    order.customerName?.trim() || 'Cliente sin registrar';

// "19 u · 3 productos"
export const describeOrderSize = (order: Pick<WhatsAppOrderSummary, 'itemCount' | 'items'>): string =>
{
    const productCount = order.items.length;
    return `${order.itemCount} u · ${productCount} ${productCount === 1 ? 'producto' : 'productos'}`;
};

// "214 pedidos en 14 días · 18 pendientes por atender"
export const describeInbox = (summary: OrderInboxSummary): string =>
{
    const recent  = `${summary.recentCount} ${summary.recentCount === 1 ? 'pedido' : 'pedidos'} en ${summary.recentDays} días`;
    const pending = summary.pending === 0
        ? 'nada pendiente por atender'
        : `${summary.pending} ${summary.pending === 1 ? 'pendiente' : 'pendientes'} por atender`;
    return `${recent} · ${pending}`;
};

// "Escala 4–7", "Escala 12+"; null si el producto no tenía escalas o el pedido es anterior al snapshot
export const describeTier = (orderLine: Pick<WhatsAppOrderLine, 'tierMinQuantity' | 'tierMaxQuantity'>): string | null =>
{
    if (orderLine.tierMinQuantity === null) return null;
    if (orderLine.tierMaxQuantity === null) return `Escala ${orderLine.tierMinQuantity}+`;
    if (orderLine.tierMaxQuantity === orderLine.tierMinQuantity) return `Escala ${orderLine.tierMinQuantity}`;
    return `Escala ${orderLine.tierMinQuantity}–${orderLine.tierMaxQuantity}`;
};

// Lo que el cliente se ahorró frente a pagar todo a precio de una unidad
export const calculateVolumeSavings = (orderLines: WhatsAppOrderLine[]): number =>
    orderLines.reduce((savings, orderLine) =>
        orderLine.basePrice === null ? savings : savings + Math.max(orderLine.basePrice - orderLine.unitPrice, 0) * orderLine.quantity, 0);

// ─── ARCHIVO ───────────────────────────────────────────────────────────────────

// Descarga un texto como archivo sin pasar por el servidor otra vez
export const downloadTextFile = (fileName: string, content: string, mimeType: string): void =>
{
    const fileUrl = URL.createObjectURL(new Blob([content], {type: mimeType}));
    const anchor  = document.createElement('a');
    anchor.href     = fileUrl;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(fileUrl);
};

// El sidebar escucha este evento para refrescar el contador de pendientes
export const ORDERS_CHANGED_EVENT = 'admin:orders-changed';
