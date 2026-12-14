import type {Section} from '@/app/interfaces/interfaces';

// Lectura de los ajustes (JSON libre) de cada bloque del inicio. El admin los escribe;
// aquí se leen a la defensiva: un ajuste con otra forma se ignora en lugar de romper la página.

export interface SectionLink
{
    label: string;
    href:  string;   // 'whatsapp' abre el chat de ventas
}

const settingOf = (section: Section, key: string): unknown => section.settings?.[key];

export const readTextSetting = (section: Section, key: string): string | undefined =>
{
    const value = settingOf(section, key);
    return typeof value === 'string' && value.trim() ? value.trim() : undefined;
};

export const readNumberSetting = (section: Section, key: string): number | undefined =>
{
    const value = settingOf(section, key);
    return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined;
};

export const readTextListSetting = (section: Section, key: string): string[] =>
{
    const value = settingOf(section, key);
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.trim() !== '') : [];
};

export const readLinkSetting = (section: Section, key: string): SectionLink | undefined =>
{
    const value = settingOf(section, key) as Partial<SectionLink> | undefined;
    return typeof value?.label === 'string' && typeof value.href === 'string' && value.label && value.href
        ? {label: value.label, href: value.href}
        : undefined;
};

// ─── CUENTA REGRESIVA ──────────────────────────────────────────────────────────

export interface CountdownParts
{
    days:    number;
    hours:   number;
    minutes: number;
    seconds: number;
}

export const splitCountdown = (remainingMs: number): CountdownParts =>
{
    const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
    return {
        days:    Math.floor(totalSeconds / 86_400),
        hours:   Math.floor((totalSeconds % 86_400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
    };
};

// ─── MEDIDAS DE LLANTA ─────────────────────────────────────────────────────────

export interface TireSize
{
    label:   string;   // "205/55 R16"
    width:   string;
    profile: string;
    rim:     string;
}

// "205/55 R16", "205/55R16" o "205 55 16" → medida; cualquier otra cosa → null
export const parseTireSize = (rawSize: string): TireSize | null =>
{
    const sizeMatch = rawSize.trim().toUpperCase().match(/^(\d{3})\s*[/\s]\s*(\d{2})\s*[R\s]?\s*(\d{2})$/);
    if (!sizeMatch) return null;
    const [, width, profile, rim] = sizeMatch;
    return {label: `${width}/${profile} R${rim}`, width, profile, rim};
};

// Filtros de la categoría llantas (los atributos del seed: ancho, perfil y rin)
export const buildTireSizeApiFilter = (tireSize: TireSize): string =>
    `ancho:${tireSize.width},perfil:${tireSize.profile},rin:${tireSize.rim}`;

export const buildTireSizeHref = (categorySlug: string, tireSize: TireSize): string =>
    `/categoria/${categorySlug}?atributo=ancho:${tireSize.width}&atributo=perfil:${tireSize.profile}&atributo=rin:${tireSize.rim}`;

// ─── KITS ──────────────────────────────────────────────────────────────────────

// Lo que incluye un kit va en la descripción corta separado por " · "
export const splitKitIncludes = (shortDescription: string): string[] =>
    shortDescription.split('·').map(includedItem => includedItem.trim()).filter(Boolean);

// ─── ÚLTIMAS UNIDADES ──────────────────────────────────────────────────────────

export const LOW_STOCK_REFERENCE = 10;   // con 10 o más unidades la barra se ve llena

// Qué tanto queda, de 0 a 100 (la barra se vacía a medida que se acaban)
export const calculateStockLevel = (stock: number): number =>
    Math.round(Math.min(Math.max(stock, 0), LOW_STOCK_REFERENCE) / LOW_STOCK_REFERENCE * 100);
