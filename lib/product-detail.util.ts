import {AttributeType} from '@/app/interfaces/enums';
import type {Fitment, ProductAttribute, ProductDetail} from '@/app/interfaces/interfaces';

// ─── FICHA DE PRODUCTO ─────────────────────────────────────────────────────────
// Helpers puros para lo que la ficha muestra en el servidor (y lo que leen los buscadores).

export interface SpecRow
{
    label:    string;
    value:    string;
    isCode?:  boolean;   // SKU y referencias van en mono
}

// "205" + "mm" → "205 mm"; los booleanos se leen como Sí/No
export const formatAttributeValue = (attribute: ProductAttribute): string | null =>
{
    if (attribute.value === null || attribute.value.trim() === '') return null;
    if (attribute.type === AttributeType.BOOLEAN) return attribute.value === 'true' ? 'Sí' : 'No';
    return attribute.unit ? `${attribute.value} ${attribute.unit}` : attribute.value;
};

// Tabla de especificaciones: atributos con valor y, al final, los códigos del producto
export const buildSpecRows = (product: Pick<ProductDetail, 'attributes' | 'sku' | 'reference' | 'gtin'>): SpecRow[] =>
{
    const attributeRows = product.attributes.flatMap(attribute =>
    {
        const formattedValue = formatAttributeValue(attribute);
        return formattedValue ? [{label: attribute.name, value: formattedValue}] : [];
    });

    return [
        ...attributeRows,
        ...(product.reference ? [{label: 'Referencia', value: product.reference, isCode: true}] : []),
        {label: 'SKU', value: product.sku, isCode: true},
        ...(product.gtin ? [{label: 'Código de barras', value: product.gtin, isCode: true}] : []),
    ];
};

// "Mazda 3 · 2015–2020"; si es un solo año, sin rango
export const formatFitment = (fitment: Fitment): string =>
{
    const years = fitment.yearFrom === fitment.yearTo ? String(fitment.yearFrom) : `${fitment.yearFrom}–${fitment.yearTo}`;
    return `${fitment.make} ${fitment.model} · ${years}`;
};

// Modelos distintos (marca + modelo), para el conteo "Compatible con N modelos"
export const countFitmentModels = (fitments: Fitment[]): number =>
    new Set(fitments.map(fitment => `${fitment.make} ${fitment.model}`.toLowerCase())).size;
