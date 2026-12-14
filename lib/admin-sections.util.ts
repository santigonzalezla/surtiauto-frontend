import {SectionType} from '@/app/interfaces/enums';
import type {Section} from '@/app/interfaces/interfaces';

// Reglas del módulo Secciones del panel: qué se puede editar de cada bloque, cómo se resume en la
// lista y cómo se arma lo que se envía a la API (admin/section).

// ─── TIPOS ─────────────────────────────────────────────────────────────────────

// Bloques propios de la página: existen una vez y solo se mueven u ocultan (el catálogo ni eso)
export const BUILTIN_SECTION_TYPES = new Set<SectionType>([SectionType.CATALOG, SectionType.TOP_ORDERED, SectionType.BULK_SHOWCASE, SectionType.CATEGORIES]);

// Los que se pueden crear, en el orden del selector del editor
export const EDITABLE_SECTION_TYPES: SectionType[] = [
    SectionType.FLASH_SALE, SectionType.VOLUME_DEAL, SectionType.KIT, SectionType.LAST_UNITS,
    SectionType.PRODUCT_RAIL, SectionType.SHOP_BY_SIZE, SectionType.BANNER,
];

// Los que muestran productos (a mano o con una regla)
export const PRODUCT_SECTION_TYPES = new Set<SectionType>([
    SectionType.PRODUCT_RAIL, SectionType.FLASH_SALE, SectionType.VOLUME_DEAL, SectionType.KIT, SectionType.LAST_UNITS,
]);

export const isBuiltinSection = (section: Pick<Section, 'type'>): boolean => BUILTIN_SECTION_TYPES.has(section.type);

// ─── REGLAS AUTOMÁTICAS (espejo de section-rule.util del backend) ──────────────

export type SectionRuleName = 'volume' | 'low_stock' | 'featured' | 'newest';
export type SectionRuleSort = 'recommended' | 'newest' | 'price_asc' | 'stock_asc';

export const SECTION_RULE_LABELS: Record<SectionRuleName, string> = {
    volume:    'Con precio por volumen',
    low_stock: 'Pocas unidades en stock',
    featured:  'Destacados',
    newest:    'Recién agregados',
};

export const SECTION_RULE_SORT_LABELS: Record<SectionRuleSort, string> = {
    recommended: 'Recomendados primero',
    newest:      'Más nuevos primero',
    price_asc:   'Menor precio primero',
    stock_asc:   'Menos stock primero',
};

export const RULE_LIMIT_OPTIONS        = [4, 6, 8, 12, 16, 24];
export const DEFAULT_STOCK_THRESHOLD   = 5;

// La regla que mejor le va a cada tipo cuando se pasa a "Automática"
export const DEFAULT_RULE_BY_TYPE: Partial<Record<SectionType, SectionRuleName>> = {
    [SectionType.VOLUME_DEAL]: 'volume',
    [SectionType.LAST_UNITS]:  'low_stock',
};

export interface SectionRuleSettings
{
    rule:           SectionRuleName;
    sort:           SectionRuleSort;
    categoryId:     string;   // '' = todas las categorías
    limit:          number;
    stockThreshold: number;
}

const isRuleName = (value: unknown): value is SectionRuleName => typeof value === 'string' && value in SECTION_RULE_LABELS;
const isRuleSort = (value: unknown): value is SectionRuleSort => typeof value === 'string' && value in SECTION_RULE_SORT_LABELS;

// Ajustes guardados → regla, o null si la sección es manual
export const readRuleSettings = (settings: Section['settings']): SectionRuleSettings | null =>
{
    if (settings?.source !== 'auto' || !isRuleName(settings.rule)) return null;
    return {
        rule:           settings.rule,
        sort:           isRuleSort(settings.sort) ? settings.sort : 'recommended',
        categoryId:     typeof settings.categoryId === 'string' ? settings.categoryId : '',
        limit:          typeof settings.limit === 'number' ? settings.limit : 8,
        stockThreshold: typeof settings.stockThreshold === 'number' ? settings.stockThreshold : DEFAULT_STOCK_THRESHOLD,
    };
};

export const buildRulePreviewQuery = (ruleSettings: SectionRuleSettings): string =>
{
    const query = new URLSearchParams({rule: ruleSettings.rule, sort: ruleSettings.sort, limit: String(ruleSettings.limit)});
    if (ruleSettings.categoryId)          query.set('categoryId', ruleSettings.categoryId);
    if (ruleSettings.rule === 'low_stock') query.set('stockThreshold', String(ruleSettings.stockThreshold));
    return query.toString();
};

// ─── ESTADO Y FECHAS ───────────────────────────────────────────────────────────

export type SectionStatus = 'fixed' | 'visible' | 'scheduled' | 'expired' | 'hidden';

export const getSectionStatus = (section: Section, now: Date = new Date()): SectionStatus =>
{
    if (section.type === SectionType.CATALOG)                    return 'fixed';
    if (!section.isActive)                                        return 'hidden';
    if (section.startsAt && new Date(section.startsAt) > now)    return 'scheduled';
    if (section.endsAt && new Date(section.endsAt) <= now)       return 'expired';
    return 'visible';
};

export const SECTION_STATUS_LABELS: Record<SectionStatus, string> = {
    fixed:     'Fija',
    visible:   'Visible',
    scheduled: 'Programada',
    expired:   'Vencida',
    hidden:    'Oculta',
};

const dayMonthFormatter = new Intl.DateTimeFormat('es-CO', {day: 'numeric', month: 'short', timeZone: 'America/Bogota'});

// "1 de dic." → "1 dic": se arma con las partes para no depender de la puntuación de cada navegador
const formatDayMonth = (isoDate: string): string =>
{
    const dateParts = dayMonthFormatter.formatToParts(new Date(isoDate));
    const day       = dateParts.find(datePart => datePart.type === 'day')?.value ?? '';
    const month     = (dateParts.find(datePart => datePart.type === 'month')?.value ?? '').replace('.', '');
    return `${day} ${month}`;
};

// "1–15 dic", "desde 1 dic", "hasta 15 dic"; sin fechas, nada
export const formatScheduleRange = (startsAt: string | null, endsAt: string | null): string | null =>
{
    if (startsAt && endsAt)
    {
        const [startDay, startMonth] = formatDayMonth(startsAt).split(' ');
        const [endDay, endMonth]     = formatDayMonth(endsAt).split(' ');
        return startMonth === endMonth ? `${startDay}–${endDay} ${endMonth}` : `${startDay} ${startMonth} – ${endDay} ${endMonth}`;
    }
    if (startsAt) return `desde ${formatDayMonth(startsAt)}`;
    if (endsAt)   return `hasta ${formatDayMonth(endsAt)}`;
    return null;
};

// ─── RESUMEN DE LA FILA ────────────────────────────────────────────────────────

const BUILTIN_SUMMARIES: Partial<Record<SectionType, string>> = {
    [SectionType.CATALOG]:       'Bloque de la página · grilla con lo recomendado · siempre visible',
    [SectionType.TOP_ORDERED]:   'Automática: lo más pedido por WhatsApp (90 días)',
    [SectionType.BULK_SHOWCASE]: 'Bloque informativo de precios por volumen',
    [SectionType.CATEGORIES]:    'Automática: orden del módulo Categorías · ayuda',
};

const pluralize = (count: number, singular: string, plural: string): string => `${count} ${count === 1 ? singular : plural}`;

// "Manual · 6 productos · con cuenta regresiva", "Automática: con precio por volumen · 8"
export const describeSection = (section: Section): string =>
{
    const builtinSummary = BUILTIN_SUMMARIES[section.type];
    if (builtinSummary) return builtinSummary;

    if (section.type === SectionType.SHOP_BY_SIZE)
    {
        const sizes = Array.isArray(section.settings?.sizes) ? section.settings.sizes.length : 0;
        return `${pluralize(sizes, 'medida', 'medidas')} de llanta · accesos rápidos`;
    }
    if (section.type === SectionType.BANNER) return 'Imagen, texto y botones';

    const ruleSettings = readRuleSettings(section.settings);
    const sourceText   = ruleSettings
        ? `Automática: ${SECTION_RULE_LABELS[ruleSettings.rule].toLowerCase()} · ${ruleSettings.limit}`
        : `Manual · ${pluralize(section.products.length, 'producto', 'productos')}`;

    return section.type === SectionType.FLASH_SALE && section.endsAt ? `${sourceText} · con cuenta regresiva` : sourceText;
};

// ─── ORDEN ─────────────────────────────────────────────────────────────────────

export const moveItem = <Item,>(items: Item[], fromIndex: number, toIndex: number): Item[] =>
{
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= items.length) return items;
    const reordered = [...items];
    const [movedItem] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, movedItem);
    return reordered;
};

// "3 de 11 · entre “Oferta relámpago” y “Catálogo”"
export const describePosition = (sections: Section[], sectionId: string): string | null =>
{
    const sectionIndex = sections.findIndex(section => section.id === sectionId);
    if (sectionIndex === -1) return null;

    const previous = sections[sectionIndex - 1];
    const next     = sections[sectionIndex + 1];
    const place    = `${sectionIndex + 1} de ${sections.length}`;

    if (previous && next) return `${place} · entre “${previous.title}” y “${next.title}”`;
    if (next)             return `${place} · justo después del inicio, antes de “${next.title}”`;
    if (previous)         return `${place} · al final, después de “${previous.title}”`;
    return place;
};

// ─── FECHAS DEL FORMULARIO ─────────────────────────────────────────────────────

// <input type="datetime-local"> trabaja en hora local sin zona: ISO ↔ "2026-12-01T00:00"
export const toDateTimeLocal = (isoDate: string | null): string =>
{
    if (!isoDate) return '';
    const date = new Date(isoDate);
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
    return offsetDate.toISOString().slice(0, 16);
};

export const fromDateTimeLocal = (localValue: string): string | null => (localValue ? new Date(localValue).toISOString() : null);

// "175/70 R13, 185/65 R15" o una por línea → lista limpia
export const parseSizeList = (rawText: string): string[] =>
    rawText.split(/[\n,]/).map(size => size.trim()).filter(Boolean);
