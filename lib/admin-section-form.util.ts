import {SectionType} from '@/app/interfaces/enums';
import type {ProductCard, Section} from '@/app/interfaces/interfaces';
import {readLinkSetting, readNumberSetting, readTextListSetting, readTextSetting} from '@/lib/home-sections.util';
import {
    DEFAULT_RULE_BY_TYPE, DEFAULT_STOCK_THRESHOLD, fromDateTimeLocal, parseSizeList, PRODUCT_SECTION_TYPES,
    readRuleSettings, toDateTimeLocal, type SectionRuleSettings,
} from '@/lib/admin-sections.util';

// Formulario del editor de una sección: se arma desde la sección guardada y se convierte de vuelta
// en lo que espera admin/section (POST o PATCH). Los ajustes que el editor no conoce se conservan.

export type ProductSource = 'manual' | 'auto';

export interface SectionForm
{
    type:           SectionType;
    title:          string;
    subtitle:       string;
    isActive:       boolean;
    source:         ProductSource;
    products:       ProductCard[];
    rule:           SectionRuleSettings;
    linkLabel:      string;
    linkHref:       string;
    maxPerOrder:    string;
    sizes:          string;
    categorySlug:   string;
    badge:          string;
    imageUrl:       string;
    primaryLabel:   string;
    primaryHref:    string;
    secondaryLabel: string;
    secondaryHref:  string;
    startsAt:       string;   // datetime-local
    endsAt:         string;
}

export type SectionFormErrors = Partial<Record<'title' | 'products' | 'endsAt' | 'sizes' | 'link', string>>;

export const MAX_SECTION_PRODUCTS = 24;

const emptyRule = (type: SectionType): SectionRuleSettings => ({
    rule: DEFAULT_RULE_BY_TYPE[type] ?? 'featured', sort: 'recommended', categoryId: '', limit: 8, stockThreshold: DEFAULT_STOCK_THRESHOLD,
});

export const buildSectionForm = (section: Section | null, type: SectionType = SectionType.VOLUME_DEAL): SectionForm =>
{
    const sectionType  = section?.type ?? type;
    const ruleSettings = section ? readRuleSettings(section.settings) : null;
    const link         = section ? readLinkSetting(section, 'link') : undefined;
    const primaryCta   = section ? readLinkSetting(section, 'primaryCta') : undefined;
    const secondaryCta = section ? readLinkSetting(section, 'secondaryCta') : undefined;
    const readText     = (key: string) => (section ? readTextSetting(section, key) ?? '' : '');

    return {
        type:           sectionType,
        title:          section?.title ?? '',
        subtitle:       section?.subtitle ?? '',
        isActive:       section?.isActive ?? true,
        source:         ruleSettings ? 'auto' : 'manual',
        products:       section?.products ?? [],
        rule:           ruleSettings ?? emptyRule(sectionType),
        linkLabel:      link?.label ?? '',
        linkHref:       link?.href ?? '',
        maxPerOrder:    String((section && readNumberSetting(section, 'maxPerOrder')) ?? ''),
        sizes:          section ? readTextListSetting(section, 'sizes').join('\n') : '',
        categorySlug:   readText('categorySlug'),
        badge:          readText('badge'),
        imageUrl:       readText('imageUrl'),
        primaryLabel:   primaryCta?.label ?? '',
        primaryHref:    primaryCta?.href ?? '',
        secondaryLabel: secondaryCta?.label ?? '',
        secondaryHref:  secondaryCta?.href ?? '',
        startsAt:       toDateTimeLocal(section?.startsAt ?? null),
        endsAt:         toDateTimeLocal(section?.endsAt ?? null),
    };
};

// Al cambiar de tipo se conservan título y productos; la regla toma la sugerida del tipo nuevo
export const changeSectionType = (form: SectionForm, type: SectionType): SectionForm => ({
    ...form,
    type,
    rule: form.source === 'auto' ? form.rule : emptyRule(type),
});

export const usesProducts = (type: SectionType): boolean => PRODUCT_SECTION_TYPES.has(type);

export const validateSectionForm = (form: SectionForm): SectionFormErrors =>
{
    const errors: SectionFormErrors = {};
    const title = form.title.trim();

    if (title.length < 2 || title.length > 80)       errors.title = 'Escribe un título de 2 a 80 caracteres.';
    if (usesProducts(form.type) && form.source === 'manual' && form.products.length === 0)
        errors.products = 'Agrega al menos un producto o pasa a automática.';
    if (form.type === SectionType.FLASH_SALE && !form.endsAt)
        errors.endsAt = 'La oferta relámpago necesita fecha de fin: de ahí sale la cuenta regresiva.';
    if (form.startsAt && form.endsAt && new Date(form.endsAt) <= new Date(form.startsAt))
        errors.endsAt = 'La fecha final debe ser posterior a la inicial.';
    if (form.type === SectionType.SHOP_BY_SIZE && parseSizeList(form.sizes).length === 0)
        errors.sizes = 'Escribe al menos una medida, por ejemplo 205/55 R16.';
    if (Boolean(form.linkLabel.trim()) !== Boolean(form.linkHref))
        errors.link = 'El botón necesita texto y destino, o ninguno de los dos.';

    return errors;
};

const toLink = (label: string, href: string) => (label.trim() && href ? {label: label.trim(), href} : undefined);

// Ajustes propios del tipo; los demás (de otro tipo o desconocidos) se mantienen tal cual
const buildSettings = (form: SectionForm, previousSettings: Section['settings']): Record<string, unknown> =>
{
    const settings: Record<string, unknown> = {...previousSettings};
    const setOrDelete = (key: string, value: unknown) =>
    {
        if (value === undefined || value === '') delete settings[key];
        else settings[key] = value;
    };

    const isAuto = usesProducts(form.type) && form.source === 'auto';
    setOrDelete('source', isAuto ? 'auto' : undefined);
    for (const ruleKey of ['rule', 'sort', 'categoryId', 'limit', 'stockThreshold'] as const)
        setOrDelete(ruleKey, isAuto ? form.rule[ruleKey] : undefined);

    setOrDelete('link', toLink(form.linkLabel, form.linkHref));

    if (form.type === SectionType.FLASH_SALE)   setOrDelete('maxPerOrder', form.maxPerOrder ? Number(form.maxPerOrder) : undefined);
    if (form.type === SectionType.SHOP_BY_SIZE)
    {
        setOrDelete('sizes', parseSizeList(form.sizes));
        setOrDelete('categorySlug', form.categorySlug);
    }
    if (form.type === SectionType.BANNER)
    {
        setOrDelete('badge', form.badge.trim());
        setOrDelete('imageUrl', form.imageUrl.trim());
        setOrDelete('primaryCta', toLink(form.primaryLabel, form.primaryHref));
        setOrDelete('secondaryCta', toLink(form.secondaryLabel, form.secondaryHref));
    }

    return settings;
};

export const buildSectionPayload = (form: SectionForm, previousSettings: Section['settings'] = null) => ({
    type:       form.type,
    title:      form.title.trim(),
    subtitle:   form.subtitle.trim(),
    isActive:   form.isActive,
    settings:   buildSettings(form, previousSettings),
    startsAt:   fromDateTimeLocal(form.startsAt),
    endsAt:     fromDateTimeLocal(form.endsAt),
    productIds: usesProducts(form.type) && form.source === 'manual' ? form.products.map(product => product.id) : [],
});
