import type {ReactNode} from 'react';
import {ArrowDown, ArrowUp} from 'lucide-react';
import styles from './statcard.module.css';

interface StatCardProps
{
    label:     string;
    value:     ReactNode;
    change?:   {text: string; direction: 'up' | 'down' | 'flat'} | null;
    caption:   string;
    flag?:     string;   // pastilla de alerta en lugar del cambio ("Revisar")
}

// Cifra principal del dashboard con su comparación contra el periodo anterior
const StatCard = ({label, value, change, caption, flag}: StatCardProps) =>
(
    <article className={styles.card}>
        <h2 className={styles.label}>{label}</h2>
        <p className={styles.value}>{value}</p>
        <p className={styles.footer}>
            {flag && <span className={styles.flag}>{flag}</span>}
            {change && (
                <span className={styles.change} data-direction={change.direction}>
                    {change.direction === 'up' && <ArrowUp aria-hidden="true"/>}
                    {change.direction === 'down' && <ArrowDown aria-hidden="true"/>}
                    <span className="visually-hidden">{change.direction === 'up' ? 'Subió ' : change.direction === 'down' ? 'Bajó ' : 'Igual, '}</span>
                    {change.text}
                </span>
            )}
            <span>{caption}</span>
        </p>
    </article>
);

export default StatCard;
