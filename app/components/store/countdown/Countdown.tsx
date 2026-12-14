'use client';

import {useSyncExternalStore} from 'react';
import {padNumber} from '@/lib/format';
import {splitCountdown} from '@/lib/home-sections.util';
import styles from './countdown.module.css';

interface CountdownProps
{
    endsAt: string;
}

// Reloj compartido que avanza cada segundo. En el servidor vale 0: se pintan guiones
// hasta hidratar, así el HTML no queda con una hora vieja ni hay error de hidratación.
const subscribeToClock = (onTick: () => void) =>
{
    const intervalId = window.setInterval(onTick, 1000);
    return () => window.clearInterval(intervalId);
};
const readClock       = () => Math.floor(Date.now() / 1000);
const readServerClock = () => 0;

const UNITS = [
    {key: 'days',    label: 'Días'},
    {key: 'hours',   label: 'Horas'},
    {key: 'minutes', label: 'Min'},
    {key: 'seconds', label: 'Seg'},
] as const;

// Cuenta regresiva de la oferta relámpago (Figma CountdownUnit). Solo existe con fecha de fin real.
const Countdown = ({endsAt}: CountdownProps) =>
{
    const nowInSeconds   = useSyncExternalStore(subscribeToClock, readClock, readServerClock);
    const isHydrated     = nowInSeconds > 0;
    const remainingMs    = new Date(endsAt).getTime() - nowInSeconds * 1000;
    const countdownParts = splitCountdown(remainingMs);

    if (isHydrated && remainingMs <= 0) return <p className={styles.ended}>La oferta terminó</p>;

    return (
        <div className={styles.countdown} role="timer" aria-label="Tiempo que queda de la oferta">
            {UNITS.map(unit => (
                <div key={unit.key} className={styles.unit}>
                    <span key={isHydrated ? countdownParts[unit.key] : 'placeholder'} className={styles.value}>
                        {isHydrated ? padNumber(countdownParts[unit.key]) : '--'}
                    </span>
                    <span className={styles.label}>{unit.label}</span>
                </div>
            ))}
        </div>
    );
};

export default Countdown;
