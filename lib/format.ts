const copFormatter = new Intl.NumberFormat('es-CO', {style: 'currency', currency: 'COP', maximumFractionDigits: 0});

// 12500 → "$ 12.500" (el espacio duro de Intl se cambia por uno normal para que no se parta raro)
export const formatCOP = (amount: number): string => copFormatter.format(amount).replace(/ /g, ' ');

const dateFormatter = new Intl.DateTimeFormat('es-CO', {day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Bogota'});

// Fechas siempre en dd/mm/yyyy
export const formatDate = (isoDate: string): string => dateFormatter.format(new Date(isoDate));

export const padNumber = (value: number): string => String(value).padStart(2, '0');

// Etiquetas cortas de escala: 379000 → "$379k"; menos de mil se deja completo
export const formatCompactCOP = (amount: number): string =>
    amount >= 1000 ? `$${Math.round(amount / 1000)}k` : formatCOP(amount);

const dayMonthFormatter = new Intl.DateTimeFormat('es-CO', {day: 'numeric', month: 'short', timeZone: 'America/Bogota'});

// "2026-12-15T…" → "15 dic" (para textos cortos como "hasta el 15 dic")
export const formatDayMonth = (isoDate: string): string =>
{
    const dateParts = dayMonthFormatter.formatToParts(new Date(isoDate));
    const dayPart   = dateParts.find(datePart => datePart.type === 'day')?.value ?? '';
    const monthPart = dateParts.find(datePart => datePart.type === 'month')?.value.replace('.', '') ?? '';
    return `${dayPart} ${monthPart}`;
};
