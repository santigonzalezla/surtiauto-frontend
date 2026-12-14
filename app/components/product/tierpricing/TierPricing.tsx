import type {CSSProperties} from 'react';
import AnimatedPrice from '@/app/components/ui/animatedprice/AnimatedPrice';
import type {PriceTier} from '@/app/interfaces/interfaces';
import {formatCOP} from '@/lib/format';
import {buildPriceTierRanges, calculatePriceTierState, findActiveRangeIndex} from '@/lib/price-tier.util';
import styles from './tierpricing.module.css';

interface TierPricingProps
{
    basePrice:        number;
    priceTiers:       PriceTier[];
    quantity:         number;
    maxQuantity:      number;
    onSelectQuantity: (quantity: number) => void;
}

// Escalas de precio (Figma TierPricing): el diferenciador del negocio. Cada escala es un botón
// que pone la cantidad mínima; la barra muestra en qué escala vas y cuánto falta para la siguiente.
const TierPricing = ({basePrice, priceTiers, quantity, maxQuantity, onSelectQuantity}: TierPricingProps) =>
{
    const priceTierRanges = buildPriceTierRanges(basePrice, priceTiers);
    if (priceTierRanges.length === 0) return null;

    const activeIndex    = findActiveRangeIndex(priceTierRanges, quantity);
    const priceTierState = calculatePriceTierState(basePrice, priceTiers, quantity);
    const nextTier       = priceTierState.nextTier;
    const canReachNext   = nextTier !== null && nextTier.minQuantity <= maxQuantity;
    // La barra llega al centro de la escala activa
    const trackStyle     = {'--tier-count': priceTierRanges.length, '--tier-progress': `${((activeIndex + 0.5) / priceTierRanges.length) * 100}%`} as CSSProperties;

    return (
        <section className={styles.tierPricing} aria-labelledby="tier-pricing-title" style={trackStyle}>
            <div className={styles.header}>
                <h2 id="tier-pricing-title" className={styles.title}>Precio por cantidad</h2>
                <span>Precio unitario · IVA incl.</span>
            </div>

            <ul className={styles.tiers}>
                {priceTierRanges.map((priceTierRange, rangeIndex) => (
                    <li key={priceTierRange.label}>
                        <button
                            type="button"
                            className={styles.tier}
                            aria-pressed={rangeIndex === activeIndex}
                            disabled={priceTierRange.minQuantity > maxQuantity}
                            onClick={() => onSelectQuantity(priceTierRange.minQuantity)}
                        >
                            <span className={styles.tierRange}>{priceTierRange.label}</span>
                            <span className={styles.tierPrice}>{formatCOP(priceTierRange.unitPrice)}</span>
                        </button>
                    </li>
                ))}
            </ul>

            <div className={styles.track} aria-hidden="true">
                {priceTierRanges.map((priceTierRange, rangeIndex) => (
                    <span key={priceTierRange.label} className={styles.dot} data-state={rangeIndex < activeIndex ? 'passed' : rangeIndex === activeIndex ? 'active' : 'pending'}/>
                ))}
            </div>

            <div className={styles.footer} aria-live="polite">
                <p className={styles.summary}>
                    Llevas {quantity} u{priceTierState.savings > 0 && <> · ahorras <AnimatedPrice amount={priceTierState.savings}/></>}
                </p>
                {nextTier && canReachNext && (
                    <button type="button" className={styles.nextTier} onClick={() => onSelectQuantity(nextTier.minQuantity)}>
                        Agrega {priceTierState.missingForNext} más → {formatCOP(nextTier.unitPrice)} c/u
                    </button>
                )}
            </div>
        </section>
    );
};

export default TierPricing;
