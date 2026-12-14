import {describe, expect, it} from 'vitest';
import {SectionType} from '@/app/interfaces/enums';
import type {Section} from '@/app/interfaces/interfaces';
import {buildSectionForm, buildSectionPayload, validateSectionForm} from './admin-section-form.util';

const savedSection: Section = {
    id: 'section-1', type: SectionType.BANNER, title: 'Prepara tu viaje', subtitle: null,
    settings: {badge: '20 – 31 dic', primaryCta: {label: 'Ver kits', href: '/buscar?q=kit'}, theme: 'dark'},
    startsAt: null, endsAt: null, sortOrder: 0, isActive: true, products: [],
};

describe('formulario de una sección', () =>
{
    it('lee los ajustes guardados y los devuelve iguales, conservando los que no conoce', () =>
    {
        const form = buildSectionForm(savedSection);
        expect(form.primaryLabel).toBe('Ver kits');

        const payload = buildSectionPayload(form, savedSection.settings);
        expect(payload.settings).toEqual(savedSection.settings);
        expect(payload.productIds).toEqual([]);
    });

    it('una sección automática guarda su regla y no envía productos', () =>
    {
        const form    = {...buildSectionForm(null, SectionType.VOLUME_DEAL), title: 'Por volumen', source: 'auto' as const};
        const payload = buildSectionPayload(form);
        expect(payload.settings).toMatchObject({source: 'auto', rule: 'volume', limit: 8});
        expect(payload.productIds).toEqual([]);
    });

    it('pide fecha de fin a la oferta relámpago y productos a una sección manual', () =>
    {
        const errors = validateSectionForm({...buildSectionForm(null, SectionType.FLASH_SALE), title: 'Remate'});
        expect(errors.endsAt).toBeDefined();
        expect(errors.products).toBeDefined();
    });

    it('un botón necesita texto y destino', () =>
    {
        const errors = validateSectionForm({...buildSectionForm(savedSection), linkLabel: 'Ver todo'});
        expect(errors.link).toBeDefined();
    });
});
