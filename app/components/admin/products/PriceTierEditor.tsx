import {Plus, X} from 'lucide-react';
import {MAX_PRICE_TIERS, describeTierDiscount, formatThousands, keepDigits, suggestNextTier, type TierRow} from '@/lib/admin-product-form.util';
import styles from './pricetiereditor.module.css';

interface PriceTierEditorProps
{
    basePrice:          string;
    tiers:              TierRow[];
    errors:             Partial<Record<string, string>>;
    onBasePriceChange:  (basePrice: string) => void;
    onTiersChange:      (tiers: TierRow[]) => void;
}

// Escalas de precio por cantidad: la fila 1 es el precio base (1 unidad); las demás bajan el precio
const PriceTierEditor = ({basePrice, tiers, errors, onBasePriceChange, onTiersChange}: PriceTierEditorProps) =>
{
    const updateTier = (position: number, changes: Partial<TierRow>) =>
        onTiersChange(tiers.map((tier, tierPosition) => (tierPosition === position ? {...tier, ...changes} : tier)));

    const removeTier = (position: number) => onTiersChange(tiers.filter((_, tierPosition) => tierPosition !== position));
    const canAddTier = tiers.length < MAX_PRICE_TIERS;
    const rowError   = errors.basePrice;

    return (
        <div className={styles.editor}>
            <div className={styles.head} aria-hidden="true">
                <span>#</span>
                <span>Desde (unidades)</span>
                <span>Precio unitario</span>
                <span>Descuento</span>
                <span/>
            </div>

            <ol className={styles.rows}>
                <li className={styles.row}>
                    <span className={styles.index}>1</span>
                    <span className={styles.box} data-locked="true">
                        <span className={styles.mono}>1</span>
                        <span className={styles.affix}>u o más</span>
                    </span>
                    <label className={styles.box} data-invalid={!!rowError}>
                        <span className="visually-hidden">Precio base (1 unidad)</span>
                        <span className={styles.affix} aria-hidden="true">$</span>
                        <input inputMode="numeric" value={formatThousands(basePrice)} onChange={event => onBasePriceChange(keepDigits(event.target.value))} placeholder="0" aria-invalid={rowError ? true : undefined}/>
                    </label>
                    <span className={styles.note}>Precio base</span>
                    <span/>
                    {rowError && <p className={styles.error}>{rowError}</p>}
                </li>

                {tiers.map((tier, position) =>
                {
                    const tierError = errors[`tier-${position}`];
                    const discount  = describeTierDiscount(basePrice, tier.unitPrice);
                    const isLast    = position === tiers.length - 1;
                    return (
                        <li key={position} className={styles.row}>
                            <span className={styles.index} data-best={isLast}>{position + 2}</span>
                            <label className={styles.box} data-invalid={!!tierError}>
                                <span className="visually-hidden">Escala {position + 2}: desde cuántas unidades</span>
                                <input className={styles.mono} inputMode="numeric" value={tier.minQuantity} onChange={event => updateTier(position, {minQuantity: keepDigits(event.target.value).slice(0, 5)})} aria-invalid={tierError ? true : undefined}/>
                                <span className={styles.affix} aria-hidden="true">u o más</span>
                            </label>
                            <label className={styles.box} data-invalid={!!tierError}>
                                <span className="visually-hidden">Escala {position + 2}: precio unitario</span>
                                <span className={styles.affix} aria-hidden="true">$</span>
                                <input inputMode="numeric" value={formatThousands(tier.unitPrice)} onChange={event => updateTier(position, {unitPrice: keepDigits(event.target.value)})} placeholder="0" aria-invalid={tierError ? true : undefined}/>
                            </label>
                            <span>{discount ? <span className={styles.discount}>{discount}</span> : <span className={styles.note}>—</span>}</span>
                            <button type="button" className={styles.remove} onClick={() => removeTier(position)} aria-label={`Quitar la escala ${position + 2}`}>
                                <X aria-hidden="true"/>
                            </button>
                            {tierError && <p className={styles.error}>{tierError}</p>}
                        </li>
                    );
                })}
            </ol>

            {canAddTier && (
                <button type="button" className={styles.add} onClick={() => onTiersChange([...tiers, suggestNextTier({basePrice, tiers})])}>
                    <Plus aria-hidden="true"/> Agregar escala
                </button>
            )}

            <p className={styles.rule}>
                <span className={styles.dot} aria-hidden="true"/>
                Escalas válidas: cantidades crecientes y precios decrecientes. Máximo {MAX_PRICE_TIERS} escalas además del precio base.
            </p>
        </div>
    );
};

export default PriceTierEditor;
