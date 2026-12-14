import {MessageCircle} from 'lucide-react';
import StatusPill from '@/app/components/admin/statuspill/StatusPill';
import {orderStatusPill} from '@/app/components/admin/statuspill/order-status';
import {WhatsAppOrderStatus} from '@/app/interfaces/enums';
import {formatCOP} from '@/lib/format';
import {formatTimeAgo} from '@/lib/admin-format.util';
import {describeCustomer, describeOrderSize, formatOrderNumber} from '@/lib/admin-orders.util';
import type {WhatsAppOrderSummary} from '@/app/interfaces/interfaces';
import styles from './orderlist.module.css';

interface OrderListProps
{
    orders:          WhatsAppOrderSummary[];
    selectedOrderId: string | null;
    onSelect:        (order: WhatsAppOrderSummary) => void;
}

// Bandeja de pedidos: cada fila es un botón que abre el detalle a la derecha (o abajo en móvil)
const OrderList = ({orders, selectedOrderId, onSelect}: OrderListProps) =>
(
    <ul className={styles.list}>
        {orders.map(order => (
            <li key={order.id}>
                <button
                    type="button"
                    className={styles.row}
                    aria-current={order.id === selectedOrderId ? 'true' : undefined}
                    onClick={() => onSelect(order)}
                >
                    <span className={styles.icon} data-pending={order.status === WhatsAppOrderStatus.SENT}>
                        <MessageCircle aria-hidden="true"/>
                    </span>
                    <span className={styles.main}>
                        <span className={styles.heading}>
                            <span className={styles.number}>{formatOrderNumber(order.numId)}</span>
                            <span className={styles.age}>· {formatTimeAgo(order.createdAt)}</span>
                        </span>
                        <span className={styles.customer}>{describeCustomer(order)}</span>
                    </span>
                    <span className={styles.amounts}>
                        <span className={styles.total}>{formatCOP(order.total)}</span>
                        <span className={styles.size}>{describeOrderSize(order)}</span>
                    </span>
                    <span className={styles.status}><StatusPill {...orderStatusPill(order.status)}/></span>
                </button>
            </li>
        ))}
    </ul>
);

export default OrderList;
