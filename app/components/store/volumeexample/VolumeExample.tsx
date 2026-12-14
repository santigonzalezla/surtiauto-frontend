'use client';

import {useState} from 'react';
import TierPricing from '@/app/components/product/tierpricing/TierPricing';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {buildPriceTierRanges} from '@/lib/price-tier.util';
import styles from './volumeexample.module.css';

// Ejemplo interactivo de escalas: tocar una escala mueve la barra y el ahorro corre hasta el valor nuevo
const VolumeExample = ({product}: {product: ProductCard}) =>
{
    const priceTierRanges        = buildPriceTierRanges(product.basePrice, product.priceTiers);
    const initialRange           = priceTierRanges.at(-2) ?? priceTierRanges[0];
    const [quantity, setQuantity] = useState(initialRange?.minQuantity ?? 1);

    return (
        <div className={styles.example}>
            <p className={styles.caption}>Ejemplo · {product.name}</p>
            <TierPricing
                basePrice={product.basePrice}
                priceTiers={product.priceTiers}
                quantity={quantity}
                maxQuantity={Math.max(product.stock, quantity)}
                onSelectQuantity={setQuantity}
            />
        </div>
    );
};

export default VolumeExample;
