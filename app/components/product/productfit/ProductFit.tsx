import Button from '@/app/components/ui/button/Button';
import {WhatsApp} from '@/app/components/svg';
import type {Fitment} from '@/app/interfaces/interfaces';
import {countFitmentModels, formatFitment} from '@/lib/product-detail.util';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import {getStoreSettings} from '@/lib/store-settings';
import styles from './productfit.module.css';

interface ProductFitProps
{
    fitments:    Fitment[];
    productName: string;
    sku:         string;
}

const MAX_VISIBLE_FITMENTS = 12;

// "¿Le sirve a mi carro?" (Figma Compatibilidad). Con compatibilidad cargada la lista los carros;
// sin ella igual ofrece confirmar por WhatsApp, que es como compra la mayoría.
const ProductFit = async ({fitments, productName, sku}: ProductFitProps) =>
{
    const {whatsapp} = await getStoreSettings();
    const modelCount      = countFitmentModels(fitments);
    const visibleFitments = fitments.slice(0, MAX_VISIBLE_FITMENTS);
    const hiddenCount     = fitments.length - visibleFitments.length;
    const confirmMessage  = `Hola, quiero confirmar si ${productName} (${sku}) le sirve a mi carro. Mi placa es: `;

    return (
        <aside className={styles.fit} aria-labelledby="fit-title">
            <p className={styles.overline}>¿Le sirve a mi carro?</p>
            <h2 id="fit-title" className={styles.title}>
                {modelCount > 0 ? `Compatible con ${modelCount} ${modelCount === 1 ? 'modelo' : 'modelos'}` : 'Te confirmamos si le sirve'}
            </h2>

            {visibleFitments.length > 0 && (
                <ul className={styles.models}>
                    {visibleFitments.map(fitment => (
                        <li key={`${fitment.make}-${fitment.model}-${fitment.yearFrom}-${fitment.engine ?? ''}-${fitment.position ?? ''}`} className={styles.model}>
                            {formatFitment(fitment)}
                            {fitment.engine && <span className={styles.modelExtra}> · {fitment.engine}</span>}
                        </li>
                    ))}
                    {hiddenCount > 0 && <li className={styles.model}>y {hiddenCount} más</li>}
                </ul>
            )}

            <p className={styles.text}>
                {modelCount > 0 ? 'Si no ves tu carro, mándanos' : 'Mándanos'} la placa o una foto de la pieza que vas a cambiar y te confirmamos en minutos.
            </p>

            <Button variant="secondary" size="large" href={buildWhatsAppLink(whatsapp.number, confirmMessage)} isExternal icon={<WhatsApp/>} isFullWidth className={styles.button}>
                Confirmar compatibilidad
            </Button>
        </aside>
    );
};

export default ProductFit;
