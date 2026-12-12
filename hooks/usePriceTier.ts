'use client';

import {useMemo} from 'react';
import type {PriceTier} from '@/app/interfaces/interfaces';
import {calculatePriceTierState, type PriceTierState} from '@/lib/price-tier.util';

// Alimenta la tabla de escalas y el mensaje "Agrega X más y baja a $Y"
export const usePriceTier = (basePrice: number, priceTiers: PriceTier[], quantity: number): PriceTierState =>
    useMemo(() => calculatePriceTierState(basePrice, priceTiers, quantity), [basePrice, priceTiers, quantity]);
