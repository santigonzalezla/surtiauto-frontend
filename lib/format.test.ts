import {formatCOP, formatDate} from './format';

describe('format', () =>
{
    it('formatea pesos colombianos sin decimales', () =>
    {
        expect(formatCOP(12_500)).toBe('$ 12.500');
        expect(formatCOP(1_250_000)).toBe('$ 1.250.000');
    });

    it('muestra las fechas en dd/mm/yyyy con hora de Colombia', () =>
    {
        expect(formatDate('2026-12-12T03:00:00.000Z')).toBe('11/12/2026');
    });
});
