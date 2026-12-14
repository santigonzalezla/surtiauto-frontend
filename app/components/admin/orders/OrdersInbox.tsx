'use client';

import {useEffect, useRef, useState} from 'react';
import {useSearchParams} from 'next/navigation';
import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import Button from '@/app/components/ui/button/Button';
import SegmentedTabs from '@/app/components/ui/segmentedtabs/SegmentedTabs';
import ConfirmModal from '@/app/components/ui/confirmmodal/ConfirmModal';
import OrderList from './OrderList';
import OrderDetail from './OrderDetail';
import {useFetch} from '@/hooks/useFetch';
import {useConfirm} from '@/hooks/useConfirm';
import {notify, notifyApiError} from '@/lib/notify';
import {prefersReducedMotion} from '@/lib/motion.util';
import {ORDER_PAGE_SIZE, ORDER_TABS, ORDERS_CHANGED_EVENT, buildOrdersUrl, describeInbox, downloadTextFile, formatOrderNumber, type OrderTab} from '@/lib/admin-orders.util';
import type {OrderCsvExport, OrderInboxSummary, Paginated, WhatsAppOrderSummary} from '@/app/interfaces/interfaces';
import styles from './ordersinbox.module.css';

// La bandeja se refresca sola mientras está abierta: los pedidos llegan sin avisar
const REFRESH_INTERVAL_MS = 60_000;
const STACKED_LAYOUT      = '(max-width: 1100px)';
const WHATSAPP_WEB_URL    = 'https://web.whatsapp.com/';

// Pedidos por WhatsApp: pestañas por estado, lista a la izquierda y detalle a la derecha
const OrdersInbox = () =>
{
    const searchParams   = useSearchParams();
    const linkedOrderId  = searchParams.get('pedido');
    const detailRef      = useRef<HTMLDivElement>(null);

    const [tab, setTab]                       = useState<OrderTab>(linkedOrderId ? 'all' : 'pending');
    const [selectedOrderId, setSelectedOrder] = useState<string | null>(linkedOrderId);
    const [extraOrders, setExtraOrders]       = useState<WhatsAppOrderSummary[]>([]);
    const [isBusy, setIsBusy]                 = useState(false);

    const {data: firstPage, isLoading, error: listError, execute: reloadList} = useFetch<Paginated<WhatsAppOrderSummary>>(buildOrdersUrl(tab, 1));
    const {data: summary, execute: reloadSummary} = useFetch<OrderInboxSummary>('admin/whatsapp-order/summary');
    const {data: linkedOrder, execute: reloadLinkedOrder} = useFetch<WhatsAppOrderSummary>(`admin/whatsapp-order/${linkedOrderId ?? ''}`, {immediate: Boolean(linkedOrderId)});
    const {execute: loadPage, isLoading: isLoadingMore} = useFetch<Paginated<WhatsAppOrderSummary>>('admin/whatsapp-order', {immediate: false});
    const {execute: changeStatus, error: actionError}   = useFetch<{message: string}>('admin/whatsapp-order', {method: 'PATCH', immediate: false});
    const {execute: exportOrders, isLoading: isExporting, error: exportError} = useFetch<OrderCsvExport>('admin/whatsapp-order/export', {immediate: false});
    const {confirm, confirmState, handleConfirm, handleCancel} = useConfirm();

    const orders        = [...(firstPage?.data ?? []), ...extraOrders];
    const selectedOrder = orders.find(order => order.id === selectedOrderId)
        ?? (linkedOrder?.id === selectedOrderId ? linkedOrder : null)
        ?? orders[0] ?? null;
    const hasMore       = firstPage ? orders.length < firstPage.total : false;

    const reloadInbox = async () =>
    {
        setExtraOrders([]);
        await Promise.all([reloadList(), reloadSummary(), linkedOrderId ? reloadLinkedOrder() : null]);
        window.dispatchEvent(new Event(ORDERS_CHANGED_EVENT));
    };

    useEffect(() =>
    {
        const refreshWhenVisible = () =>
        {
            if (document.visibilityState !== 'visible') return;
            void reloadList();
            void reloadSummary();
        };
        const intervalId = window.setInterval(refreshWhenVisible, REFRESH_INTERVAL_MS);
        return () => window.clearInterval(intervalId);
    }, [reloadList, reloadSummary]);

    useEffect(() => { if (listError) notifyApiError(listError); }, [listError]);
    useEffect(() => { if (actionError) notifyApiError(actionError); }, [actionError]);
    useEffect(() => { if (exportError) notifyApiError(exportError); }, [exportError]);

    const handleTabChange = (nextTab: OrderTab) =>
    {
        setTab(nextTab);
        setExtraOrders([]);
        setSelectedOrder(null);
    };

    const handleSelect = (order: WhatsAppOrderSummary) =>
    {
        setSelectedOrder(order.id);
        // En pantallas angostas el detalle queda debajo de la lista: se lleva la vista hasta él
        if (window.matchMedia(STACKED_LAYOUT).matches)
            detailRef.current?.scrollIntoView({behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start'});
    };

    const handleLoadMore = async () =>
    {
        const nextPage   = Math.floor(orders.length / ORDER_PAGE_SIZE) + 1;
        const loadedPage = await loadPage({}, buildOrdersUrl(tab, nextPage));
        if (loadedPage) setExtraOrders([...extraOrders, ...loadedPage.data]);
    };

    const handleConfirmOrder = async (order: WhatsAppOrderSummary) =>
    {
        const isConfirmed = await confirm({
            title:        `¿Marcar ${formatOrderNumber(order.numId)} como atendido?`,
            message:      `Se descuentan ${order.itemCount} unidades del stock. Hazlo cuando la venta ya esté cerrada en WhatsApp: no se puede deshacer.`,
            confirmLabel: 'Marcar atendido',
        });
        if (!isConfirmed) return;

        setIsBusy(true);
        const result = await changeStatus({}, `admin/whatsapp-order/${order.id}/confirm`);
        setIsBusy(false);
        if (!result) return;

        notify.success(`${formatOrderNumber(order.numId)} quedó atendido`, 'El stock de cada producto ya se actualizó.');
        await reloadInbox();
    };

    const handleCancelOrder = async (order: WhatsAppOrderSummary) =>
    {
        const isConfirmed = await confirm({
            title:        `¿Cancelar ${formatOrderNumber(order.numId)}?`,
            message:      'El pedido sale de pendientes y el stock no cambia. No se puede deshacer.',
            confirmLabel: 'Cancelar pedido',
            cancelLabel:  'Volver',
            isDanger:     true,
        });
        if (!isConfirmed) return;

        setIsBusy(true);
        const result = await changeStatus({}, `admin/whatsapp-order/${order.id}/cancel`);
        setIsBusy(false);
        if (!result) return;

        notify.success(`${formatOrderNumber(order.numId)} quedó cancelado`);
        await reloadInbox();
    };

    // No guardamos el teléfono del cliente: el chat se encuentra buscando el número del pedido
    const handleOpenChat = async (order: WhatsAppOrderSummary) =>
    {
        const orderNumber = formatOrderNumber(order.numId);
        try
        {
            await navigator.clipboard.writeText(orderNumber);
            notify.success(`Copiamos ${orderNumber}`, 'Pégalo en la búsqueda de WhatsApp para encontrar el chat.');
        }
        catch
        {
            notify.info(`Busca ${orderNumber} en WhatsApp`, 'No pudimos copiarlo: escríbelo en la búsqueda de chats.');
        }
        window.open(WHATSAPP_WEB_URL, '_blank', 'noopener,noreferrer');
    };

    const handleExport = async () =>
    {
        const status    = ORDER_TABS.find(orderTab => orderTab.value === tab)?.status;
        const csvExport = await exportOrders({}, status ? `admin/whatsapp-order/export?status=${status}` : 'admin/whatsapp-order/export');
        if (!csvExport) return;

        if (csvExport.rowCount === 0) return notify.info('No hay pedidos para exportar', 'Esta pestaña está vacía.');
        downloadTextFile(csvExport.fileName, csvExport.content, 'text/csv;charset=utf-8');
        notify.success(`Exportamos ${csvExport.rowCount} ${csvExport.rowCount === 1 ? 'pedido' : 'pedidos'}`);
    };

    const tabs = ORDER_TABS.map(orderTab => ({value: orderTab.value, label: orderTab.label, count: summary ? summary[orderTab.countKey] : undefined}));

    return (
        <div className={styles.page}>
            <PageHeader
                title="Pedidos por WhatsApp"
                subtitle={summary ? describeInbox(summary) : ' '}
                actions={<Button variant="secondary" isDisabled={isExporting} onClick={handleExport}>{isExporting ? 'Exportando…' : 'Exportar CSV'}</Button>}
            />

            <div className={styles.tabs}><SegmentedTabs tabs={tabs} value={tab} onChange={handleTabChange} label="Estado de los pedidos"/></div>

            <div className={styles.body}>
                <div className={styles.listPanel}>
                    {isLoading && orders.length === 0 ? (
                        <p className={styles.state}>Cargando pedidos…</p>
                    ) : listError && orders.length === 0 ? (
                        <p className={styles.state}>No pudimos cargar los pedidos. Recarga la página en unos segundos.</p>
                    ) : orders.length === 0 ? (
                        <p className={styles.state}>{tab === 'pending' ? 'No hay pedidos por atender. Los nuevos aparecen aquí solos.' : 'No hay pedidos en esta pestaña.'}</p>
                    ) : (
                        <>
                            <OrderList orders={orders} selectedOrderId={selectedOrder?.id ?? null} onSelect={handleSelect}/>
                            {hasMore && (
                                <div className={styles.more}>
                                    <Button variant="secondary" isDisabled={isLoadingMore} onClick={handleLoadMore}>
                                        {isLoadingMore ? 'Cargando…' : `Ver más (${(firstPage?.total ?? 0) - orders.length})`}
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div ref={detailRef} className={styles.detail}>
                    {selectedOrder ? (
                        <OrderDetail
                            key={selectedOrder.id}
                            order={selectedOrder}
                            isBusy={isBusy}
                            onConfirm={() => handleConfirmOrder(selectedOrder)}
                            onCancel={() => handleCancelOrder(selectedOrder)}
                            onOpenChat={() => handleOpenChat(selectedOrder)}
                        />
                    ) : (
                        <p className={styles.state}>Elige un pedido para ver el detalle.</p>
                    )}
                </div>
            </div>

            <ConfirmModal confirmState={confirmState} onConfirm={handleConfirm} onCancel={handleCancel}/>
        </div>
    );
};

export default OrdersInbox;
