import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import StatusPill from '@/app/components/admin/statuspill/StatusPill';
import {orderStatusPill} from '@/app/components/admin/statuspill/order-status';
import {formatCOP} from '@/lib/format';
import {formatTimeAgo} from '@/lib/admin-format.util';
import type {DashboardActivity} from '@/app/interfaces/interfaces';
import styles from './recentorders.module.css';

const RecentOrders = ({orders}: {orders: DashboardActivity['recentOrders']}) =>
{
    const seeAll = <Link href="/admin/pedidos" className={styles.seeAll}>Ver todos <ArrowRight aria-hidden="true"/></Link>;

    return (
        <PanelCard title="Pedidos recientes por WhatsApp" action={seeAll}>
            {orders.length === 0 ? (
                <p className={styles.empty}>Todavía no llegan pedidos.</p>
            ) : (
                <div className={styles.scroll}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th scope="col">Pedido</th>
                                <th scope="col">Productos</th>
                                <th scope="col">Unidades</th>
                                <th scope="col">Total estimado</th>
                                <th scope="col">Hace</th>
                                <th scope="col">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(order => (
                                <tr key={order.id}>
                                    <td className={styles.number}><Link href={`/admin/pedidos?pedido=${order.id}`}>#SA-{order.numId}</Link></td>
                                    <td className={styles.products}>{order.productNames.join(', ')}</td>
                                    <td>{order.itemCount}</td>
                                    <td className={styles.total}>{formatCOP(order.total)}</td>
                                    <td>{formatTimeAgo(order.createdAt)}</td>
                                    <td><StatusPill {...orderStatusPill(order.status)}/></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </PanelCard>
    );
};

export default RecentOrders;
