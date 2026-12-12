import {calculateDiscountPercent, findBestTier} from './price-tier.util';
import {formatCompactCOP} from './format';

describe('mejor escala y etiquetas', () =>
{
    it('encuentra la mejor escala y su descuento', () =>
    {
        expect(findBestTier([{minQuantity: 12, unitPrice: 9_800}, {minQuantity: 6, unitPrice: 10_500}])).toEqual({minQuantity: 12, unitPrice: 9_800});
        expect(findBestTier([])).toBeNull();
        expect(calculateDiscountPercent(12_000, 9_800)).toBe(18);
    });

    it('abrevia los precios de las etiquetas de escala', () =>
    {
        expect(formatCompactCOP(379_000)).toBe('$379k');
        expect(formatCompactCOP(800)).toBe('$ 800');
    });
});
