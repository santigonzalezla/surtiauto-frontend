'use client';

import {useEffect, useState} from 'react';
import {Plus} from 'lucide-react';
import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import StatCard from '@/app/components/admin/dashboard/StatCard';
import OrdersChart from '@/app/components/admin/dashboard/OrdersChart';
import TopProducts from '@/app/components/admin/dashboard/TopProducts';
import RecentOrders from '@/app/components/admin/dashboard/RecentOrders';
import Button from '@/app/components/ui/button/Button';
import SegmentedTabs from '@/app/components/ui/segmentedtabs/SegmentedTabs';
import {useFetch} from '@/hooks/useFetch';
import {notifyApiError} from '@/lib/notify';
import {calculatePercentChange, formatMillionsCOP} from '@/lib/admin-format.util';
import type {ActivityComparison, DashboardActivity} from '@/app/interfaces/interfaces';
import styles from './dashboard.module.css';

type RangeValue = '1' | '7' | '14' | '30';

const RANGE_TABS: {value: RangeValue; label: string}[] = [
    {value: '1',  label: 'Hoy'},
    {value: '7',  label: '7 días'},
    {value: '14', label: '14 días'},
    {value: '30', label: '30 días'},
];

const todayFormatter = new Intl.DateTimeFormat('es-CO', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Bogota'});

const formatToday = (): string =>
{
    const today = todayFormatter.format(new Date()).replace(',', '');
    return `${today.charAt(0).toUpperCase()}${today.slice(1)}`;
};

const describeRange = (days: number): string => (days === 1 ? 'hoy' : `${days} días`);

// Cambio en porcentaje (pedidos, valor) o en puntos (participación por volumen)
const buildChange = (comparison: ActivityComparison, unit: '%' | 'pts') =>
{
    const difference = unit === '%' ? calculatePercentChange(comparison.current, comparison.previous) : comparison.current - comparison.previous;
    if (difference === null) return null;
    const direction = difference > 0 ? 'up' : difference < 0 ? 'down' : 'flat';
    return {text: unit === '%' ? `${Math.abs(difference)}%` : `${Math.abs(difference)} pts`, direction} as const;
};

export default function DashboardPage()
{
    const [range, setRange] = useState<RangeValue>('14');
    const {data: activity, error} = useFetch<DashboardActivity>(`dashboard/activity?days=${range}`);

    useEffect(() => { if (error) notifyApiError(error); }, [error]);

    const days        = Number(range);
    const hadPrevious = (activity?.orders.previous ?? 0) > 0;
    // Sin pedidos en el periodo anterior no hay con qué comparar: se dice en vez de mostrar +100%
    const comparedTo  = !hadPrevious ? 'sin pedidos en el periodo anterior' : days === 1 ? 'vs. ayer' : `vs. ${days} días antes`;

    return (
        <>
            <PageHeader
                title="Dashboard"
                subtitle={`${formatToday()} · ${days === 1 ? 'hoy' : `últimos ${days} días`}`}
                actions={(
                    <>
                        <SegmentedTabs label="Rango de fechas" tabs={RANGE_TABS} value={range} onChange={setRange}/>
                        <Button href="/admin/productos/nuevo" icon={<Plus/>}>Nuevo producto</Button>
                    </>
                )}
            />

            {activity && (
                <div className={styles.content} aria-busy={activity.days !== days}>
                    <div className={styles.stats}>
                        <StatCard
                            label={`Pedidos por WhatsApp · ${describeRange(activity.days)}`}
                            value={activity.orders.current}
                            change={buildChange(activity.orders, '%')}
                            caption={comparedTo}
                        />
                        <StatCard
                            label="Valor estimado pedidos"
                            value={formatMillionsCOP(activity.estimatedValue.current)}
                            change={buildChange(activity.estimatedValue, '%')}
                            caption={comparedTo}
                        />
                        <StatCard
                            label="Pedidos con precio por volumen"
                            value={`${activity.volumeShare.current}%`}
                            change={hadPrevious ? buildChange(activity.volumeShare, 'pts') : null}
                            caption="pagaron precio de escala"
                        />
                        <StatCard
                            label="Productos sin stock"
                            value={activity.stock.outOfStock}
                            flag={activity.stock.outOfStock > 0 ? 'Revisar' : undefined}
                            caption={`de ${activity.stock.published} publicados`}
                        />
                    </div>

                    <div className={styles.charts}>
                        <OrdersChart daily={activity.daily}/>
                        <TopProducts products={activity.topProducts} days={activity.days}/>
                    </div>

                    <RecentOrders orders={activity.recentOrders}/>
                </div>
            )}
        </>
    );
}
