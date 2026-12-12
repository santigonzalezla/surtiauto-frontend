import {calculatePriceTierState, findActiveTier, findNextTier} from './price-tier.util';

const BASE_PRICE  = 12_000;
const PRICE_TIERS = [{minQuantity: 12, unitPrice: 9_800}, {minQuantity: 6, unitPrice: 10_500}];

describe('price-tier.util', () =>
{
    it('usa el precio base cuando no alcanza ninguna escala', () =>
    {
        const priceTierState = calculatePriceTierState(BASE_PRICE, PRICE_TIERS, 2);

        expect(priceTierState).toEqual({unitPrice: 12_000, total: 24_000, activeTier: null, nextTier: PRICE_TIERS[1], missingForNext: 4, savings: 0});
    });

    it('aplica la escala más alta alcanzada aunque lleguen desordenadas', () =>
    {
        expect(findActiveTier(PRICE_TIERS, 6)).toEqual({minQuantity: 6, unitPrice: 10_500});
        expect(findActiveTier(PRICE_TIERS, 30)).toEqual({minQuantity: 12, unitPrice: 9_800});
    });

    it('calcula cuánto falta para la siguiente escala y el ahorro', () =>
    {
        const priceTierState = calculatePriceTierState(BASE_PRICE, PRICE_TIERS, 8);

        expect(priceTierState.missingForNext).toBe(4);
        expect(priceTierState.savings).toBe(12_000);
        expect(priceTierState.total).toBe(84_000);
    });

    it('no hay siguiente escala cuando ya está en la última', () =>
    {
        expect(findNextTier(PRICE_TIERS, 12)).toBeNull();
        expect(calculatePriceTierState(BASE_PRICE, PRICE_TIERS, 12).missingForNext).toBe(0);
    });
});
