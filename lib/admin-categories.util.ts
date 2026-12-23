import {AttributeType} from '@/app/interfaces/enums';
import type {Category, CategoryAttribute} from '@/app/interfaces/interfaces';

// ─── CATEGORÍA ─────────────────────────────────────────────────────────────────

export interface CategoryForm
{
    name:        string;
    description: string;   // descripción corta: también es la meta description
    introText:   string;   // texto arriba de la grilla (SEO)
    imageUrl:    string;
    isActive:    boolean;
}

export type FormErrors = Partial<Record<string, string>>;

export const buildCategoryForm = (category: Category | null): CategoryForm => ({
    name:        category?.name ?? '',
    description: category?.description ?? '',
    introText:   category?.introText ?? '',
    imageUrl:    category?.imageUrl ?? '',
    isActive:    category?.isActive ?? true,
});

// Mismas reglas del DTO del backend
export const validateCategoryForm = (form: CategoryForm): FormErrors =>
{
    const errors: FormErrors = {};
    const nameLength = form.name.trim().length;
    if (nameLength < 2)  errors.name = 'Escribe el nombre (mínimo 2 caracteres).';
    if (nameLength > 80) errors.name = 'Máximo 80 caracteres.';
    if (form.description.trim().length > 160) errors.description = 'Máximo 160 caracteres: Google corta el resto.';
    if (form.introText.trim().length > 1200)  errors.introText = 'Máximo 1.200 caracteres.';
    return errors;
};

// Los textos vacíos se mandan como "" (el backend los guarda vacíos) y la imagen vacía como null para quitarla
export const buildCategoryPayload = (form: CategoryForm) => ({
    name:        form.name.trim(),
    description: form.description.trim(),
    introText:   form.introText.trim(),
    imageUrl:    form.imageUrl.trim() || null,
    isActive:    form.isActive,
});

// "6 categorías · 1 oculta"
export const describeCategories = (categories: Category[]): string =>
{
    const hiddenCount = categories.filter(category => !category.isActive).length;
    const total       = `${categories.length} ${categories.length === 1 ? 'categoría' : 'categorías'}`;
    return hiddenCount ? `${total} · ${hiddenCount} ${hiddenCount === 1 ? 'oculta' : 'ocultas'}` : total;
};

export const describeProductCount = (count: number): string => `${count} ${count === 1 ? 'producto' : 'productos'}`;

export const categoryStatusPill = (category: Pick<Category, 'isActive'>) =>
    (category.isActive ? {label: 'Visible', tone: 'accent' as const} : {label: 'Oculta', tone: 'muted' as const});

// ─── ATRIBUTO ──────────────────────────────────────────────────────────────────

export const ATTRIBUTE_TYPE_OPTIONS = [
    {value: AttributeType.TEXT,    label: 'Texto'},
    {value: AttributeType.NUMBER,  label: 'Número'},
    {value: AttributeType.SELECT,  label: 'Lista de opciones'},
    {value: AttributeType.BOOLEAN, label: 'Sí / No'},
];

export interface AttributeForm
{
    name:         string;
    type:         AttributeType;
    unit:         string;
    options:      string;   // una opción por línea o separadas por coma
    isRequired:   boolean;
    isFilterable: boolean;
}

export const buildAttributeForm = (attribute: CategoryAttribute | null): AttributeForm => ({
    name:         attribute?.name ?? '',
    type:         attribute?.type ?? AttributeType.TEXT,
    unit:         attribute?.unit ?? '',
    options:      (attribute?.options ?? []).join('\n'),
    isRequired:   attribute?.isRequired ?? false,
    isFilterable: attribute?.isFilterable ?? true,
});

// "Radial, Convencional\nRunflat" → ["Radial", "Convencional", "Runflat"], sin repetidos ni vacíos
export const parseOptions = (rawOptions: string): string[] =>
    [...new Set(rawOptions.split(/[\n,]/).map(option => option.trim()).filter(Boolean))];

export const hasUnit = (type: AttributeType): boolean => type === AttributeType.NUMBER || type === AttributeType.TEXT;

export const validateAttributeForm = (form: AttributeForm): FormErrors =>
{
    const errors: FormErrors = {};
    const nameLength = form.name.trim().length;
    if (nameLength < 2 || nameLength > 60) errors.name = 'Entre 2 y 60 caracteres.';
    if (form.unit.trim().length > 20) errors.unit = 'Máximo 20 caracteres.';
    if (form.type === AttributeType.SELECT)
    {
        const options = parseOptions(form.options);
        if (options.length < 2)  errors.options = 'Escribe al menos 2 opciones.';
        if (options.length > 50) errors.options = 'Máximo 50 opciones.';
        if (options.some(option => option.length > 60)) errors.options = 'Cada opción tiene máximo 60 caracteres.';
    }
    return errors;
};

// El tipo solo se manda al crear: el backend no deja cambiarlo después
export const buildAttributePayload = (form: AttributeForm, isNew: boolean) => ({
    name:         form.name.trim(),
    ...(isNew && {type: form.type}),
    unit:         hasUnit(form.type) ? form.unit.trim() : '',
    options:      form.type === AttributeType.SELECT ? parseOptions(form.options) : [],
    isRequired:   form.isRequired,
    isFilterable: form.isFilterable,
});

export const describeAttributeType = (attribute: Pick<CategoryAttribute, 'type' | 'unit' | 'options'>): string =>
{
    const typeLabel = ATTRIBUTE_TYPE_OPTIONS.find(option => option.value === attribute.type)?.label ?? attribute.type;
    if (attribute.type === AttributeType.SELECT) return `${typeLabel} · ${attribute.options.length} opciones`;
    return attribute.unit ? `${typeLabel} · ${attribute.unit}` : typeLabel;
};
