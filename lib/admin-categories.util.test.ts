import {describe, expect, it} from 'vitest';
import {AttributeType} from '@/app/interfaces/enums';
import {
    buildAttributeForm, buildAttributePayload, buildCategoryForm, buildCategoryPayload, describeAttributeType, describeCategories, parseOptions,
    validateAttributeForm, validateCategoryForm,
} from './admin-categories.util';

const category = {
    id: 'cat', name: 'Llantas', slug: 'llantas', description: null, introText: null, imageUrl: '/img/llanta.webp',
    sortOrder: 0, isActive: true, updatedAt: '2026-12-14T00:00:00Z', productCount: 4,
};

describe('admin-categories.util', () =>
{
    it('valida nombre y largo de la descripción como el backend', () =>
    {
        expect(validateCategoryForm(buildCategoryForm(category))).toEqual({});
        expect(validateCategoryForm({...buildCategoryForm(category), name: 'L'}).name).toBeDefined();
        expect(validateCategoryForm({...buildCategoryForm(category), description: 'x'.repeat(161)}).description).toBeDefined();
    });

    it('una imagen vacía se manda como null para quitarla', () =>
    {
        expect(buildCategoryPayload({...buildCategoryForm(category), imageUrl: '  '}).imageUrl).toBeNull();
        expect(buildCategoryPayload(buildCategoryForm(category)).imageUrl).toBe('/img/llanta.webp');
    });

    it('resume cuántas hay y cuántas están ocultas', () =>
    {
        expect(describeCategories([category])).toBe('1 categoría');
        expect(describeCategories([category, {...category, id: 'b', isActive: false}])).toBe('2 categorías · 1 oculta');
    });

    it('las opciones aceptan comas o líneas, sin repetidos, y una lista necesita 2', () =>
    {
        expect(parseOptions('Radial, Convencional\nRadial\n\n Runflat ')).toEqual(['Radial', 'Convencional', 'Runflat']);
        const listForm = {...buildAttributeForm(null), name: 'Tipo', type: AttributeType.SELECT, options: 'Radial'};
        expect(validateAttributeForm(listForm).options).toBe('Escribe al menos 2 opciones.');
    });

    it('el tipo solo viaja al crear y la unidad solo en texto o número', () =>
    {
        const numberForm = {...buildAttributeForm(null), name: 'Ancho', type: AttributeType.NUMBER, unit: 'mm'};
        expect(buildAttributePayload(numberForm, true)).toMatchObject({type: AttributeType.NUMBER, unit: 'mm', options: []});
        expect(buildAttributePayload(numberForm, false)).not.toHaveProperty('type');
        expect(buildAttributePayload({...numberForm, type: AttributeType.BOOLEAN}, true).unit).toBe('');
        expect(describeAttributeType({type: AttributeType.SELECT, unit: null, options: ['a', 'b']})).toBe('Lista de opciones · 2 opciones');
    });
});
