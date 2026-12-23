import {AttributeType, ProductStatus} from '@/app/interfaces/enums';
import type {CategoryAttribute, ProductDetail} from '@/app/interfaces/interfaces';
import {calculateDiscountPercent} from './price-tier.util';

// ─── ESTADO DEL FORMULARIO ─────────────────────────────────────────────────────
// Los números se editan como texto (solo dígitos) y se convierten al armar el payload.

export const MAX_PRICE_TIERS = 6;   // mismo tope del backend (ArrayMaxSize)
const SKU_PATTERN  = /^[A-Z0-9][A-Z0-9-]{1,39}$/i;
const GTIN_PATTERN = /^\d{8}$|^\d{12,14}$/;

export interface TierRow     { minQuantity: string; unitPrice: string }
export interface FitmentRow  { make: string; model: string; yearFrom: string; yearTo: string; engine: string; position: string }
export interface FaqRow      { question: string; answer: string }

export interface ProductForm
{
    name:             string;
    brand:            string;
    sku:              string;
    reference:        string;
    gtin:             string;
    categoryId:       string;
    stock:            string;
    basePrice:        string;
    compareAtPrice:   string;
    shortDescription: string;
    description:      string;
    status:           ProductStatus;
    isFeatured:       boolean;
    tiers:            TierRow[];
    attributeValues:  Record<string, string>;   // categoryAttributeId → valor
    fitments:         FitmentRow[];
    faqs:             FaqRow[];
}

export type ProductFormErrors = Partial<Record<string, string>>;

const toText = (value: number | null | undefined): string => (value === null || value === undefined ? '' : String(value));

export const buildProductForm = (product: ProductDetail | null, defaultCategoryId = ''): ProductForm => ({
    name:             product?.name ?? '',
    brand:            product?.brand ?? '',
    sku:              product?.sku ?? '',
    reference:        product?.reference ?? '',
    gtin:             product?.gtin ?? '',
    categoryId:       product?.categoryId ?? defaultCategoryId,
    stock:            toText(product?.stock ?? 0),
    basePrice:        toText(product?.basePrice),
    compareAtPrice:   toText(product?.compareAtPrice),
    shortDescription: product?.shortDescription ?? '',
    description:      product?.description ?? '',
    status:           product?.status ?? ProductStatus.DRAFT,
    isFeatured:       product?.isFeatured ?? false,
    tiers:            [...(product?.priceTiers ?? [])].sort((first, second) => first.minQuantity - second.minQuantity)
        .map(priceTier => ({minQuantity: String(priceTier.minQuantity), unitPrice: String(priceTier.unitPrice)})),
    attributeValues:  Object.fromEntries((product?.attributes ?? []).map(attribute => [attribute.categoryAttributeId, attribute.value ?? ''])),
    fitments:         (product?.fitments ?? []).map(fitment => ({
        make: fitment.make, model: fitment.model, yearFrom: String(fitment.yearFrom), yearTo: String(fitment.yearTo),
        engine: fitment.engine ?? '', position: fitment.position ?? '',
    })),
    faqs:             (product?.faqs ?? []).map(faq => ({question: faq.question, answer: faq.answer})),
});

// "320.000" → "320000": los campos de dinero y cantidades solo guardan dígitos
export const keepDigits = (rawValue: string): string => rawValue.replace(/\D/g, '').slice(0, 9);

// "320000" → "320.000" para mostrarlo mientras se escribe
export const formatThousands = (digits: string): string => (digits ? Number(digits).toLocaleString('es-CO') : '');

const toNumber = (digits: string): number | null => (digits.trim() === '' ? null : Number(digits));

// ─── ESCALAS ───────────────────────────────────────────────────────────────────

// Descuento de cada escala frente al precio base ("−6,6%"); null si falta un dato
export const describeTierDiscount = (basePrice: string, unitPrice: string): string | null =>
{
    const base = toNumber(basePrice);
    const unit = toNumber(unitPrice);
    if (!base || !unit || unit >= base) return null;
    const percent = (1 - unit / base) * 100;
    return `−${percent.toLocaleString('es-CO', {maximumFractionDigits: 1})}%`;
};

// La siguiente escala sugerida: el doble de unidades y 5% menos que la anterior
export const suggestNextTier = (form: Pick<ProductForm, 'basePrice' | 'tiers'>): TierRow =>
{
    const lastTier     = form.tiers.at(-1);
    const lastQuantity = toNumber(lastTier?.minQuantity ?? '') ?? 1;
    const lastPrice    = toNumber(lastTier?.unitPrice ?? '') ?? toNumber(form.basePrice) ?? 0;
    return {
        minQuantity: String(Math.max(lastQuantity * 2, 2)),
        unitPrice:   lastPrice ? String(Math.round(lastPrice * 0.95 / 100) * 100) : '',
    };
};

// Misma regla del backend (arePriceTiersValid), pero con el error en la fila que lo causa
export const validateTiers = (basePrice: string, tiers: TierRow[]): Record<number, string> =>
{
    const tierErrors: Record<number, string> = {};
    let previousQuantity = 1;
    let previousPrice    = toNumber(basePrice) ?? Number.POSITIVE_INFINITY;

    tiers.forEach((tier, position) =>
    {
        const quantity  = toNumber(tier.minQuantity);
        const unitPrice = toNumber(tier.unitPrice);
        if (!quantity || !unitPrice)        tierErrors[position] = 'Completa la cantidad y el precio.';
        else if (quantity <= previousQuantity) tierErrors[position] = `Debe empezar desde ${previousQuantity + 1} unidades.`;
        else if (unitPrice >= previousPrice)   tierErrors[position] = 'Debe costar menos que la escala anterior.';
        previousQuantity = quantity ?? previousQuantity;
        previousPrice    = unitPrice ?? previousPrice;
    });

    return tierErrors;
};

// ─── VALIDACIÓN ────────────────────────────────────────────────────────────────

const validateLength = (value: string, min: number, max: number, label: string): string | undefined =>
{
    const length = value.trim().length;
    if (length < min) return min === 1 ? `Escribe ${label}.` : `${label.charAt(0).toUpperCase()}${label.slice(1)}: mínimo ${min} caracteres.`;
    if (length > max) return `Máximo ${max} caracteres.`;
    return undefined;
};

// Mismas reglas de los DTO del backend; publicar además exige foto y atributos obligatorios
export const validateProductForm = (form: ProductForm, attributes: CategoryAttribute[], imageCount: number): ProductFormErrors =>
{
    const errors: ProductFormErrors = {
        name:             validateLength(form.name, 3, 140, 'el nombre'),
        brand:            validateLength(form.brand, 2, 60, 'la marca'),
        shortDescription: validateLength(form.shortDescription, 20, 300, 'el resumen'),
    };

    if (!SKU_PATTERN.test(form.sku.trim())) errors.sku = 'Solo letras, números y guiones (2 a 40).';
    if (form.gtin && !GTIN_PATTERN.test(form.gtin)) errors.gtin = 'El código de barras tiene 8, 12, 13 o 14 dígitos.';
    if (!form.categoryId) errors.categoryId = 'Elige la categoría.';
    if (!toNumber(form.basePrice)) errors.basePrice = 'Escribe el precio de 1 unidad.';
    if (toNumber(form.stock) === null) errors.stock = 'Escribe las unidades disponibles (puede ser 0).';

    const compareAtPrice = toNumber(form.compareAtPrice);
    const basePrice      = toNumber(form.basePrice);
    if (compareAtPrice !== null && basePrice !== null && compareAtPrice <= basePrice) errors.compareAtPrice = 'Debe ser mayor que el precio actual.';

    if (form.tiers.length > MAX_PRICE_TIERS) errors.tiers = `Máximo ${MAX_PRICE_TIERS} escalas.`;
    Object.entries(validateTiers(form.basePrice, form.tiers)).forEach(([position, message]) => { errors[`tier-${position}`] = message; });

    form.fitments.forEach((fitment, position) =>
    {
        const yearFrom = Number(fitment.yearFrom);
        const yearTo   = Number(fitment.yearTo);
        if (fitment.make.trim().length < 2 || !fitment.model.trim()) errors[`fitment-${position}`] = 'Completa la marca y el modelo del vehículo.';
        else if (!(yearFrom >= 1950 && yearTo <= 2100 && yearFrom <= yearTo)) errors[`fitment-${position}`] = 'Revisa los años: desde 1950 y "hasta" igual o mayor que "desde".';
    });

    form.faqs.forEach((faq, position) =>
    {
        if (faq.question.trim().length < 5 || faq.answer.trim().length < 2) errors[`faq-${position}`] = 'Escribe la pregunta (mín. 5 caracteres) y la respuesta.';
    });

    if (form.status === ProductStatus.PUBLISHED)
    {
        if (imageCount === 0) errors.images = 'Para publicar, sube al menos una foto.';
        attributes.filter(attribute => attribute.isRequired && !form.attributeValues[attribute.id]?.trim())
            .forEach(attribute => { errors[`attribute-${attribute.id}`] = `${attribute.name} es obligatorio para publicar.`; });
    }

    return Object.fromEntries(Object.entries(errors).filter(([, message]) => message)) as ProductFormErrors;
};

// ─── PAYLOAD ───────────────────────────────────────────────────────────────────

const optionalText = (value: string): string | undefined => value.trim() || undefined;

// Las listas se mandan completas (el backend las reemplaza). Un atributo vacío se manda como "" para borrarlo.
export const buildProductPayload = (form: ProductForm, attributes: CategoryAttribute[]) => ({
    name:             form.name.trim(),
    brand:            form.brand.trim(),
    sku:              form.sku.trim().toUpperCase(),
    reference:        optionalText(form.reference),
    gtin:             optionalText(form.gtin),
    categoryId:       form.categoryId,
    stock:            toNumber(form.stock) ?? 0,
    basePrice:        toNumber(form.basePrice) ?? 0,
    compareAtPrice:   toNumber(form.compareAtPrice) ?? undefined,
    shortDescription: form.shortDescription.trim(),
    description:      optionalText(form.description),
    status:           form.status,
    isFeatured:       form.isFeatured,
    priceTiers:       form.tiers.map(tier => ({minQuantity: Number(tier.minQuantity), unitPrice: Number(tier.unitPrice)})),
    attributeValues:  attributes.map(attribute => ({categoryAttributeId: attribute.id, value: (form.attributeValues[attribute.id] ?? '').trim()})),
    fitments:         form.fitments.map(fitment => ({
        make: fitment.make.trim(), model: fitment.model.trim(), yearFrom: Number(fitment.yearFrom), yearTo: Number(fitment.yearTo),
        engine: optionalText(fitment.engine), position: optionalText(fitment.position),
    })),
    faqs:             form.faqs.map(faq => ({question: faq.question.trim(), answer: faq.answer.trim()})),
});

// Vista previa de la tarjeta de la tienda con lo que hay escrito
export const describeBestTierHint = (form: Pick<ProductForm, 'basePrice' | 'tiers'>): string | null =>
{
    const validTiers = form.tiers.filter(tier => toNumber(tier.minQuantity) && toNumber(tier.unitPrice));
    const bestTier   = validTiers.at(-1);
    const basePrice  = toNumber(form.basePrice);
    if (!bestTier || !basePrice) return null;
    return `−${calculateDiscountPercent(basePrice, Number(bestTier.unitPrice))}% x${bestTier.minQuantity}`;
};

// Los atributos sí/no se guardan como "Sí"/"No" (así los normaliza el backend)
export const ATTRIBUTE_BOOLEAN_OPTIONS = [{value: '', label: 'Sin definir'}, {value: 'Sí', label: 'Sí'}, {value: 'No', label: 'No'}];
export const isNumberAttribute = (attribute: Pick<CategoryAttribute, 'type'>): boolean => attribute.type === AttributeType.NUMBER;
