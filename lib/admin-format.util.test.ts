import {describe, expect, it} from 'vitest';
import {calculatePercentChange, formatDayKey, formatMillionsCOP, formatTimeAgo} from './admin-format.util';

describe('admin-format.util', () =>
{
    it('pasa a millones desde un millón', () =>
    {
        expect(formatMillionsCOP(86_400_000)).toBe('$86,4 M');
        expect(formatMillionsCOP(9_000_000)).toBe('$9 M');
        expect(formatMillionsCOP(640_000)).toBe('$ 640.000');
    });

    it('calcula el cambio y no inventa uno si antes no hubo nada', () =>
    {
        expect(calculatePercentChange(112, 100)).toBe(12);
        expect(calculatePercentChange(80, 100)).toBe(-20);
        expect(calculatePercentChange(5, 0)).toBeNull();
    });

    it('dice hace cuánto llegó', () =>
    {
        const now = new Date('2026-12-13T15:00:00Z');
        expect(formatTimeAgo('2026-12-13T14:56:00Z', now)).toBe('4 min');
        expect(formatTimeAgo('2026-12-13T12:00:00Z', now)).toBe('3 h');
        expect(formatTimeAgo('2026-12-11T12:00:00Z', now)).toBe('2 d');
    });

    it('formatea el día de la gráfica', () =>
    {
        expect(formatDayKey('2026-11-28')).toBe('Sáb 28 nov');
    });
});
