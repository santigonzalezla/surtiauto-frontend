import {Copy, MessageCircle, User} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import StatusPill from '@/app/components/admin/statuspill/StatusPill';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import {orderStatusPill} from '@/app/components/admin/statuspill/order-status';
import {WhatsAppOrderStatus} from '@/app/interfaces/enums';
import {formatCOP, formatDate} from '@/lib/format';
import {formatTimeAgo} from '@/lib/admin-format.util';
import {calculateVolumeSavings, describeCustomer, describeTier, formatOrderNumber} from '@/lib/admin-orders.util';
import type {WhatsAppOrderSummary} from '@/app/interfaces/interfaces';
import styles from './orderdetail.module.css';

interface OrderDetailProps
{
    order:         WhatsAppOrderSummary;
    isBusy:        boolean;
    onConfirm:     () => void;
    onCancel:      () => void;
    onOpenChat:    () => void;
}

const timeFormatter = new Intl.DateTimeFormat('es-CO', {hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Bogota'});

// "13/12/2026 10:30"
const formatDateTime = (isoDate: string): string => `${formatDate(isoDate)} ${timeFormatter.format(new Date(isoDate))}`;

// Qué pasó con el pedido cuando ya no está pendiente
const describeClosedOrder = (order: WhatsAppOrderSummary): string =>
    order.status === WhatsAppOrderStatus.CONFIRMED
        ? `Atendido el ${formatDateTime(order.confirmedAt ?? order.updatedAt)}. El stock ya se descontó.`
        : `Cancelado el ${formatDateTime(order.updatedAt)}. El stock no se tocó.`;

// Detalle del pedido: cliente, líneas con su escala, ahorro, total y acciones
const OrderDetail = ({order, isBusy, onConfirm, onCancel, onOpenChat}: OrderDetailProps) =>
{
    const volumeSavings = calculateVolumeSavings(order.items);
    const isPending     = order.status === WhatsAppOrderStatus.SENT;

    return (
        <section className={styles.panel} aria-labelledby="order-detail-title">
            <header className={styles.header}>
                <div className={styles.headingText}>
                    <p className={styles.number}>{formatOrderNumber(order.numId)}</p>
                    <h2 id="order-detail-title" className={styles.title}>Pedido de hace {formatTimeAgo(order.createdAt)}</h2>
                    <p className={styles.date}>{formatDateTime(order.createdAt)}</p>
                </div>
                <StatusPill {...orderStatusPill(order.status)}/>
            </header>

            <div className={styles.customer}>
                <span className={styles.avatar} aria-hidden="true"><User/></span>
                <div className={styles.customerText}>
                    <p className={styles.customerName}>{describeCustomer(order)}</p>
                    <p className={styles.note}>{order.customerNote ? `Nota: “${order.customerNote}”` : 'Sin nota del cliente'}</p>
                </div>
            </div>

            <ul className={styles.lines}>
                {order.items.map(orderLine =>
                {
                    const tierLabel = describeTier(orderLine);
                    return (
                        <li key={orderLine.productId} className={styles.line}>
                            <span className={styles.thumb}><ProductImage src={orderLine.imageUrl ?? undefined} alt="" sizes="44px"/></span>
                            <div className={styles.lineText}>
                                <p className={styles.lineName}>{orderLine.productName}</p>
                                <p className={styles.lineMeta}>
                                    <span>{orderLine.quantity} × {formatCOP(orderLine.unitPrice)}</span>
                                    {tierLabel && <span className={styles.tier}>{tierLabel}</span>}
                                </p>
                            </div>
                            <p className={styles.lineTotal}>{formatCOP(orderLine.lineTotal)}</p>
                        </li>
                    );
                })}
            </ul>

            <div className={styles.totals}>
                {volumeSavings > 0 && (
                    <p className={styles.savings}><span>Ahorro por volumen</span><strong>−{formatCOP(volumeSavings)}</strong></p>
                )}
                <p className={styles.total}><span>Total estimado</span><strong>{formatCOP(order.total)}</strong></p>
            </div>

            <Button variant="whatsapp" size="large" icon={<MessageCircle/>} isFullWidth onClick={onOpenChat}>Buscar el chat en WhatsApp</Button>
            <p className={styles.hint}><Copy aria-hidden="true"/> Copiamos {formatOrderNumber(order.numId)} para que lo pegues en la búsqueda de WhatsApp.</p>

            {isPending ? (
                <>
                    <div className={styles.actions}>
                        <Button variant="dark" isFullWidth isDisabled={isBusy} onClick={onConfirm}>Marcar atendido</Button>
                        <Button variant="secondary" isDisabled={isBusy} onClick={onCancel}>Cancelar</Button>
                    </div>
                    <p className={styles.hint}>Al marcar atendido se descuenta el stock de cada producto.</p>
                </>
            ) : (
                <p className={styles.closed}>{describeClosedOrder(order)}</p>
            )}
        </section>
    );
};

export default OrderDetail;
