import type {PriceTier} from '@/app/interfaces/interfaces';

// Misma regla que backend/src/modules/product/price-tier.util.ts. El precio que vale es el del
// servidor (lo recalcula al cotizar y al crear el pedido); esto solo sirve para mostrarlo al instante.

export interface PriceTierState
{
    unitPrice:      number;
    total:          number;
    activeTier:     PriceTier | null;
    nextTier:       PriceTier | null;
    missingForNext: number;
    savings:        number;
}

const sortByQuantity = (priceTiers: PriceTier[]): PriceTier[] =>
    [...priceTiers].sort((firstTier, secondTier) => firstTier.minQuantity - secondTier.minQuantity);

export const findActiveTier = (priceTiers: PriceTier[], quantity: number): PriceTier | null =>
    sortByQuantity(priceTiers).filter(priceTier => quantity >= priceTier.minQuantity).at(-1) ?? null;

export const findNextTier = (priceTiers: PriceTier[], quantity: number): PriceTier | null =>
    sortByQuantity(priceTiers).find(priceTier => priceTier.minQuantity > quantity) ?? null;

// La escala más alta: la que se muestra como "desde" en las tarjetas
export const findBestTier = (priceTiers: PriceTier[]): PriceTier | null => sortByQuantity(priceTiers).at(-1) ?? null;

// 12.000 → 9.800 = 18 (porcentaje entero que se ahorra por unidad)
export const calculateDiscountPercent = (basePrice: number, unitPrice: number): number =>
    basePrice > 0 ? Math.round((1 - unitPrice / basePrice) * 100) : 0;

export const calculatePriceTierState = (basePrice: number, priceTiers: PriceTier[], quantity: number): PriceTierState =>
{
    const activeTier = findActiveTier(priceTiers, quantity);
    const nextTier   = findNextTier(priceTiers, quantity);
    const unitPrice  = activeTier?.unitPrice ?? basePrice;

    return {
        unitPrice,
        total:          unitPrice * quantity,
        activeTier,
        nextTier,
        missingForNext: nextTier ? nextTier.minQuantity - quantity : 0,
        savings:        (basePrice - unitPrice) * quantity,
    };
};

export interface PriceTierRange
{
    label:       string;    // "1–3 u", "12+ u"
    minQuantity: number;    // desde cuántas unidades aplica
    unitPrice:   number;
    isBest:      boolean;   // la última escala: la que se resalta
}

// Escalas como rangos para la vista en lista: precio base hasta la primera escala y luego cada escala
export const buildPriceTierRanges = (basePrice: number, priceTiers: PriceTier[]): PriceTierRange[] =>
{
    const sortedTiers = sortByQuantity(priceTiers).filter(priceTier => priceTier.minQuantity > 1);
    if (sortedTiers.length === 0) return [];

    const rangeStarts = [{minQuantity: 1, unitPrice: basePrice}, ...sortedTiers];
    return rangeStarts.map((rangeStart, rangeIndex) =>
    {
        const nextStart = rangeStarts[rangeIndex + 1];
        const isLast    = nextStart === undefined;
        const label     = isLast
            ? `${rangeStart.minQuantity}+ u`
            : nextStart.minQuantity - 1 === rangeStart.minQuantity ? `${rangeStart.minQuantity} u` : `${rangeStart.minQuantity}–${nextStart.minQuantity - 1} u`;
        return {label, minQuantity: rangeStart.minQuantity, unitPrice: rangeStart.unitPrice, isBest: isLast};
    });
};

// Índice del rango que aplica a la cantidad: el último cuyo mínimo ya se alcanzó
export const findActiveRangeIndex = (priceTierRanges: PriceTierRange[], quantity: number): number =>
    priceTierRanges.findLastIndex(priceTierRange => quantity >= priceTierRange.minQuantity);
