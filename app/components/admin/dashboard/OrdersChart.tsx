'use client';

import {useState} from 'react';
import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import {formatDayKey, formatMillionsCOP} from '@/lib/admin-format.util';
import type {DashboardActivity} from '@/app/interfaces/interfaces';
import styles from './orderschart.module.css';

type DailyOrders = DashboardActivity['daily'][number];

const GRID_INTERVALS = 3;
const DENSE_RANGE    = 14;   // con más días se rotulan uno de cada tres para que no se encimen

// Escala "redonda" (1, 2, 5, 10, 20…) para que las líneas guía caigan en números limpios
const buildScale = (maxValue: number): {top: number; ticks: number[]} =>
{
    if (maxValue === 0) return {top: GRID_INTERVALS, ticks: [0, 1, 2, 3]};
    const rawStep   = maxValue / GRID_INTERVALS;
    // Los pedidos son enteros: el paso nunca baja de 1
    const magnitude = Math.max(10 ** Math.floor(Math.log10(rawStep)), 1);
    const step      = [1, 2, 5, 10].map(factor => factor * magnitude).find(candidate => candidate >= rawStep) ?? 10 * magnitude;
    const top       = Math.max(Math.ceil(maxValue / step), GRID_INTERVALS) * step;
    return {top, ticks: Array.from({length: Math.round(top / step) + 1}, (_unused, tickIndex) => tickIndex * step)};
};

const describeDay = (day: DailyOrders) => `${day.orders} ${day.orders === 1 ? 'pedido' : 'pedidos'} · ${formatMillionsCOP(day.total)}`;

// Barras de pedidos por día: hoy en naranja (parcial), el pico en navy con su valor. Tooltip al pasar
// o al enfocar con teclado; "Ver tabla" muestra los mismos datos en una tabla accesible.
const OrdersChart = ({daily}: {daily: DailyOrders[]}) =>
{
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [isTableView, setIsTableView] = useState(false);

    const peakOrders = Math.max(...daily.map(day => day.orders), 0);
    const peakIndex  = peakOrders > 0 ? daily.findIndex(day => day.orders === peakOrders) : -1;
    const todayIndex = daily.length - 1;
    const scale      = buildScale(peakOrders);
    const isDense    = daily.length > DENSE_RANGE;

    const subtitle = peakIndex >= 0
        ? `Pico: ${peakOrders} ${peakOrders === 1 ? 'pedido' : 'pedidos'} el ${formatDayKey(daily[peakIndex].date).toLowerCase()}`
        : 'Aún no hay pedidos en este rango';

    const toggle = (
        <button type="button" className={styles.toggle} onClick={() => setIsTableView(!isTableView)}>
            {isTableView ? 'Ver gráfica' : 'Ver tabla'}
        </button>
    );

    return (
        <PanelCard title="Pedidos por WhatsApp por día" subtitle={subtitle} action={toggle}>
            {isTableView ? (
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead><tr><th scope="col">Día</th><th scope="col">Pedidos</th><th scope="col">Valor estimado</th></tr></thead>
                        <tbody>
                            {daily.map(day => (
                                <tr key={day.date}><td>{formatDayKey(day.date)}</td><td>{day.orders}</td><td>{formatMillionsCOP(day.total)}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <>
                    <div className={styles.chart}>
                        <ul className={styles.axis} aria-hidden="true">
                            {[...scale.ticks].reverse().map(tick => <li key={tick}>{tick}</li>)}
                        </ul>
                        <div className={styles.plot}>
                            <div className={styles.grid} aria-hidden="true">
                                {scale.ticks.map(tick => <span key={tick} className={styles.gridLine} style={{bottom: `${tick / scale.top * 100}%`}}/>)}
                            </div>
                            <ol className={styles.bars}>
                                {daily.map((day, dayIndex) =>
                                {
                                    const isToday   = dayIndex === todayIndex;
                                    const isPeak    = dayIndex === peakIndex && !isToday;
                                    const showValue = (isPeak || isToday) && day.orders > 0;
                                    const showLabel = !isDense || dayIndex % 3 === 0 || isToday;
                                    return (
                                        <li key={day.date} className={styles.column}>
                                            <button
                                                type="button"
                                                className={styles.hitArea}
                                                onMouseEnter={() => setActiveIndex(dayIndex)}
                                                onMouseLeave={() => setActiveIndex(null)}
                                                onFocus={() => setActiveIndex(dayIndex)}
                                                onBlur={() => setActiveIndex(null)}
                                                aria-label={`${formatDayKey(day.date)}${isToday ? ' (hoy, parcial)' : ''}: ${describeDay(day)}`}
                                            >
                                                <span className={styles.track}>
                                                    {showValue && <span className={styles.value} style={{bottom: `${day.orders / scale.top * 100}%`}}>{day.orders}</span>}
                                                    <span
                                                        className={styles.bar}
                                                        data-kind={isToday ? 'today' : isPeak ? 'peak' : 'day'}
                                                        data-active={activeIndex === dayIndex}
                                                        style={{height: `${day.orders / scale.top * 100}%`}}
                                                    />
                                                </span>
                                                <span className={styles.dayLabel} aria-hidden="true">{showLabel ? Number(day.date.slice(8)) : ''}</span>
                                            </button>
                                            {activeIndex === dayIndex && (
                                                <span className={styles.tooltip} data-align={dayIndex > daily.length * 0.7 ? 'end' : 'start'} aria-hidden="true">
                                                    <span className={styles.tooltipDay}>{formatDayKey(day.date)}{isToday ? ' · parcial' : ''}</span>
                                                    <strong>{describeDay(day)}</strong>
                                                </span>
                                            )}
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
                    </div>
                    <ul className={styles.legend}>
                        <li data-kind="day">Pedidos del día</li>
                        <li data-kind="today">Hoy (parcial)</li>
                    </ul>
                </>
            )}
        </PanelCard>
    );
};

export default OrdersChart;
