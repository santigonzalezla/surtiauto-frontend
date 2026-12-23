import type {PublicSettings, SocialLinks, WhatsAppSchedule, WhatsAppSettings} from '@/app/interfaces/interfaces';
import {BUSINESS_INFO} from './business-info';
import {SITE_NAME, WHATSAPP_NUMBER} from './constants';

// ─── CONFIGURACIÓN DE LA TIENDA ────────────────────────────────────────────────
// Lo que el admin edita en Configuración, ya resuelto para pintar: si la API no responde o una clave
// no se ha guardado, se usan los valores por defecto (los mismos del backend) y los datos entre corchetes.

export interface BusinessDetails
{
    name:         string;
    legalName:    string;
    taxId:        string;
    address:      string;
    city:         string;
    email:        string;
    privacyEmail: string;
}

export interface StoreSettings
{
    whatsapp:        WhatsAppSettings;
    business:        BusinessDetails;
    socialLinks:     SocialLinks;
    announcement?:   string;   // solo si está activa
    shippingNotice?: string;
}

// Igual a buildDefaultWhatsAppSettings del backend (setting-defaults.ts)
export const DEFAULT_WHATSAPP_SETTINGS: WhatsAppSettings = {
    number:           WHATSAPP_NUMBER,
    schedule:         {days: [1, 2, 3, 4, 5, 6], opensAt: '08:00', closesAt: '18:00'},
    orderTemplate:    'Hola, quiero hacer este pedido (#{pedido}):\n\n{items}\n\nTotal: {total}\n\nNota: {nota}',
    helpTemplate:     'Hola, necesito ayuda para encontrar la referencia de: {producto}',
    afterHoursNotice: {isActive: false, text: 'Te respondemos mañana desde las 8:00 a. m.'},
};

const withFallback = (value: string | undefined, fallback: string): string => (value?.trim() ? value.trim() : fallback);

export const resolveStoreSettings = (settings: PublicSettings | null): StoreSettings =>
{
    const storeInfo = settings?.storeInfo ?? {};
    return {
        whatsapp:    settings?.whatsapp ?? DEFAULT_WHATSAPP_SETTINGS,
        business:    {
            name:         withFallback(storeInfo.name, SITE_NAME),
            legalName:    withFallback(storeInfo.legalName, BUSINESS_INFO.legalName),
            taxId:        withFallback(storeInfo.taxId, BUSINESS_INFO.taxId),
            address:      withFallback(storeInfo.address, BUSINESS_INFO.address),
            city:         withFallback(storeInfo.city, BUSINESS_INFO.city),
            email:        withFallback(storeInfo.email, BUSINESS_INFO.email),
            privacyEmail: withFallback(storeInfo.privacyEmail, BUSINESS_INFO.privacyEmail),
        },
        socialLinks:    settings?.socialLinks ?? {},
        announcement:   settings?.announcementBar?.isActive && settings.announcementBar.text ? settings.announcementBar.text : undefined,
        shippingNotice: settings?.shippingNotice?.text || undefined,
    };
};

// Un dato que el cliente todavía no entrega ("[NIT]"): la tienda lo muestra igual, pero sin enlazarlo
export const isPendingValue = (value: string): boolean => value.startsWith('[');

// ─── HORARIO ───────────────────────────────────────────────────────────────────

const DAY_NAMES = ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const DAY_SHORT = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 7].map(dayNumber => ({value: dayNumber, label: DAY_SHORT[dayNumber], name: DAY_NAMES[dayNumber]}));

// "08:00" → "8:00 a. m." (como lo escribe Intl en es-CO)
export const formatHour = (hour24: string): string =>
{
    const [hours, minutes] = hour24.split(':').map(Number);
    const period           = hours < 12 ? 'a. m.' : 'p. m.';
    return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${period}`;
};

// [1..6] → "Lun a Sáb" · [1, 3, 5] → "Lun, Mié y Vie" · todos → "Todos los días"
const describeDays = (days: number[]): string =>
{
    const sortedDays = [...days].sort((first, second) => first - second);
    if (sortedDays.length === 7) return 'Todos los días';
    const isConsecutive = sortedDays.every((dayNumber, index) => index === 0 || dayNumber === sortedDays[index - 1] + 1);
    if (isConsecutive && sortedDays.length >= 3) return `${DAY_SHORT[sortedDays[0]]} a ${DAY_SHORT[sortedDays.at(-1) ?? 0]}`;
    const dayLabels = sortedDays.map(dayNumber => DAY_SHORT[dayNumber]);
    return dayLabels.length > 1 ? `${dayLabels.slice(0, -1).join(', ')} y ${dayLabels.at(-1)}` : dayLabels.join('');
};

// "Lun a Sáb · 8:00 a. m. – 6:00 p. m."
export const describeSchedule = (schedule: WhatsAppSchedule): string =>
    (schedule.days.length === 0 ? 'Sin horario de atención' : `${describeDays(schedule.days)} · ${formatHour(schedule.opensAt)} – ${formatHour(schedule.closesAt)}`);

const bogotaClock = new Intl.DateTimeFormat('en-US', {timeZone: 'America/Bogota', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
const WEEKDAY_NUMBERS: Record<string, number> = {Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7};
const toMinutes = (hour24: string): number => { const [hours, minutes] = hour24.split(':').map(Number); return hours * 60 + minutes; };

// ¿El equipo está atendiendo ahora? Siempre en hora de Colombia, esté donde esté el cliente
export const isWithinSchedule = (schedule: WhatsAppSchedule, now: Date = new Date()): boolean =>
{
    const clockParts = Object.fromEntries(bogotaClock.formatToParts(now).map(part => [part.type, part.value]));
    const weekday    = WEEKDAY_NUMBERS[clockParts.weekday];
    const minutesNow = Number(clockParts.hour) * 60 + Number(clockParts.minute);
    return schedule.days.includes(weekday) && minutesNow >= toMinutes(schedule.opensAt) && minutesNow < toMinutes(schedule.closesAt);
};

// El aviso fuera de horario, solo si está activo y el equipo no está atendiendo
export const findAfterHoursNotice = (whatsapp: WhatsAppSettings, now: Date = new Date()): string | null =>
    (whatsapp.afterHoursNotice.isActive && !isWithinSchedule(whatsapp.schedule, now) ? whatsapp.afterHoursNotice.text : null);

// ─── PLANTILLAS ────────────────────────────────────────────────────────────────

export const fillHelpTemplate = (template: string, productLabel: string): string => template.replaceAll('{producto}', productLabel);

interface OrderPreviewData
{
    itemsText: string;
    totalText: string;
    note?:     string;
}

// Misma regla que buildOrderMessage del backend: sin nota se quita su renglón. El número de pedido
// todavía no existe en la vista previa: se muestra "SA-…".
export const fillOrderTemplate = (template: string, {itemsText, totalText, note}: OrderPreviewData): string =>
{
    const templateLines = note ? template.split('\n') : template.split('\n').filter(templateLine => !templateLine.includes('{nota}'));
    return templateLines.join('\n')
        .replaceAll('{items}', itemsText)
        .replaceAll('{total}', totalText)
        .replaceAll('{pedido}', 'SA-…')
        .replaceAll('{nota}', note ?? '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
};
