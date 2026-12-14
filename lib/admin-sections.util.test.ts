import {describe, expect, it} from 'vitest';
import {SectionType} from '@/app/interfaces/enums';
import type {Section} from '@/app/interfaces/interfaces';
import {buildRulePreviewQuery, describePosition, describeSection, formatScheduleRange, getSectionStatus, moveItem, parseSizeList, readRuleSettings} from './admin-sections.util';

const buildSection = (overrides: Partial<Section> = {}): Section => ({
    id: 'section-1', type: SectionType.FLASH_SALE, title: 'Oferta relámpago', subtitle: null, settings: null,
    startsAt: null, endsAt: null, sortOrder: 0, isActive: true, products: [], ...overrides,
});

describe('secciones del panel', () =>
{
    it('el estado sigue la visibilidad y las fechas; el catálogo siempre es fijo', () =>
    {
        const now = new Date('2026-12-13T12:00:00Z');
        expect(getSectionStatus(buildSection({type: SectionType.CATALOG, isActive: false}), now)).toBe('fixed');
        expect(getSectionStatus(buildSection({isActive: false}), now)).toBe('hidden');
        expect(getSectionStatus(buildSection({startsAt: '2026-12-20T05:00:00Z'}), now)).toBe('scheduled');
        expect(getSectionStatus(buildSection({endsAt: '2026-12-01T05:00:00Z'}), now)).toBe('expired');
        expect(getSectionStatus(buildSection(), now)).toBe('visible');
    });

    it('resume el rango de fechas en hora de Colombia', () =>
    {
        expect(formatScheduleRange('2026-12-01T05:00:00Z', '2026-12-15T05:00:00Z')).toBe('1–15 dic');
        expect(formatScheduleRange(null, '2026-12-15T05:00:00Z')).toBe('hasta 15 dic');
        expect(formatScheduleRange(null, null)).toBeNull();
    });

    it('describe el origen de los productos', () =>
    {
        expect(describeSection(buildSection({endsAt: '2026-12-15T05:00:00Z'}))).toBe('Manual · 0 productos · con cuenta regresiva');
        expect(describeSection(buildSection({type: SectionType.VOLUME_DEAL, settings: {source: 'auto', rule: 'volume', limit: 8}})))
            .toBe('Automática: con precio por volumen · 8');
    });

    it('la regla solo existe en secciones automáticas y arma su consulta', () =>
    {
        expect(readRuleSettings({rule: 'volume'})).toBeNull();
        const ruleSettings = readRuleSettings({source: 'auto', rule: 'low_stock', stockThreshold: 3})!;
        expect(buildRulePreviewQuery(ruleSettings)).toBe('rule=low_stock&sort=recommended&limit=8&stockThreshold=3');
    });

    it('mueve un elemento sin salirse de la lista', () =>
    {
        expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
        expect(moveItem(['a', 'b', 'c'], 0, 5)).toEqual(['a', 'b', 'c']);
    });

    it('describe la posición entre sus vecinas', () =>
    {
        const sections = [buildSection({id: 'a', title: 'Uno'}), buildSection({id: 'b', title: 'Dos'}), buildSection({id: 'c', title: 'Tres'})];
        expect(describePosition(sections, 'b')).toBe('2 de 3 · entre “Uno” y “Tres”');
    });

    it('lee las medidas separadas por comas o por líneas', () =>
    {
        expect(parseSizeList('205/55 R16, 185/65 R15\n\n175/70 R13')).toEqual(['205/55 R16', '185/65 R15', '175/70 R13']);
    });
});
