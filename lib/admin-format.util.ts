import {formatCOP} from './format';

const MINUTE_MS = 60_000;
const HOUR_MS   = 60 * MINUTE_MS;
const DAY_MS    = 24 * HOUR_MS;

// 86_400_000 → "$86,4 M": las cifras grandes del dashboard se leen mejor en millones
export const formatMillionsCOP = (amount: number): string =>
{
    if (amount < 1_000_000) return formatCOP(amount);
    const millions = (amount / 1_000_000).toLocaleString('es-CO', {maximumFractionDigits: 1});
    return `$${millions} M`;
};

// Cambio contra el periodo anterior; null si antes no hubo nada con qué comparar
export const calculatePercentChange = (current: number, previous: number): number | null =>
    previous === 0 ? null : Math.round((current - previous) / previous * 100);

// "4 min", "3 h", "2 d": cuánto hace que llegó un pedido
export const formatTimeAgo = (isoDate: string, now: Date = new Date()): string =>
{
    const elapsed = Math.max(now.getTime() - new Date(isoDate).getTime(), 0);
    if (elapsed < HOUR_MS) return `${Math.max(Math.floor(elapsed / MINUTE_MS), 1)} min`;
    if (elapsed < DAY_MS)  return `${Math.floor(elapsed / HOUR_MS)} h`;
    return `${Math.floor(elapsed / DAY_MS)} d`;
};

const weekdayFormatter = new Intl.DateTimeFormat('es-CO', {weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'});

// "2026-11-28" → "Sáb 28 nov" (la clave ya es el día de Bogotá: se formatea en UTC para no correrlo)
export const formatDayKey = (dayKey: string): string =>
{
    const dateParts = weekdayFormatter.formatToParts(new Date(`${dayKey}T00:00:00Z`));
    const readPart  = (partType: Intl.DateTimeFormatPartTypes) =>
        (dateParts.find(datePart => datePart.type === partType)?.value ?? '').replace('.', '');
    const weekday   = readPart('weekday');
    return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${readPart('day')} ${readPart('month')}`;
};
