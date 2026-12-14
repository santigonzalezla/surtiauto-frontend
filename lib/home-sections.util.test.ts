import {describe, expect, it} from 'vitest';
import type {Section} from '@/app/interfaces/interfaces';
import {SectionType} from '@/app/interfaces/enums';
import {buildTireSizeHref, calculateStockLevel, parseTireSize, readLinkSetting, readNumberSetting, splitCountdown, splitKitIncludes} from './home-sections.util';

const buildSection = (settings: Record<string, unknown> | null): Section => ({
    id: 'section-1', type: SectionType.BANNER, title: 'Banner', subtitle: null, settings,
    startsAt: null, endsAt: null, sortOrder: 0, isActive: true, products: [],
});

describe('splitCountdown', () =>
{
    it('parte los milisegundos en días, horas, minutos y segundos', () =>
        expect(splitCountdown(((2 * 24 + 14) * 3600 + 36 * 60 + 9) * 1000)).toEqual({days: 2, hours: 14, minutes: 36, seconds: 9}));

    it('nunca devuelve negativos cuando ya terminó', () =>
        expect(splitCountdown(-5000)).toEqual({days: 0, hours: 0, minutes: 0, seconds: 0}));
});

describe('parseTireSize', () =>
{
    it.each(['205/55 R16', '205/55R16', '205 55 16', ' 205/55 r16 '])('entiende "%s"', rawSize =>
        expect(parseTireSize(rawSize)).toEqual({label: '205/55 R16', width: '205', profile: '55', rim: '16'}));

    it('ignora lo que no es una medida', () => expect(parseTireSize('Otra medida')).toBeNull());

    it('arma el enlace con los tres filtros', () =>
        expect(buildTireSizeHref('llantas', parseTireSize('185/65 R15')!)).toBe('/categoria/llantas?atributo=ancho:185&atributo=perfil:65&atributo=rin:15'));
});

describe('ajustes de la sección', () =>
{
    it('lee un enlace solo si trae texto y destino', () =>
    {
        expect(readLinkSetting(buildSection({cta: {label: 'Ver', href: '/catalogo'}}), 'cta')).toEqual({label: 'Ver', href: '/catalogo'});
        expect(readLinkSetting(buildSection({cta: {label: 'Ver'}}), 'cta')).toBeUndefined();
        expect(readLinkSetting(buildSection(null), 'cta')).toBeUndefined();
    });

    it('ignora números que no son positivos', () =>
    {
        expect(readNumberSetting(buildSection({maxPerOrder: 8}), 'maxPerOrder')).toBe(8);
        expect(readNumberSetting(buildSection({maxPerOrder: '8'}), 'maxPerOrder')).toBeUndefined();
        expect(readNumberSetting(buildSection({maxPerOrder: 0}), 'maxPerOrder')).toBeUndefined();
    });
});

describe('kits y stock', () =>
{
    it('separa lo que incluye el kit', () =>
        expect(splitKitIncludes('Batería 12V · Instalación ·  Revisión eléctrica')).toEqual(['Batería 12V', 'Instalación', 'Revisión eléctrica']));

    it('la barra de stock va de 0 a 100', () =>
    {
        expect(calculateStockLevel(3)).toBe(30);
        expect(calculateStockLevel(40)).toBe(100);
        expect(calculateStockLevel(-1)).toBe(0);
    });
});
