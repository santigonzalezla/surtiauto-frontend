import Image from 'next/image';
import Link from 'next/link';
import Button from '@/app/components/ui/button/Button';
import {ArrowUpRight} from 'lucide-react';
import {WhatsApp} from '@/app/components/svg';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import {getStoreSettings} from '@/lib/store-settings';
import styles from './homebento.module.css';

// Bento del hero (Figma "Bento"): mayoristas, más pedidos y ayuda con la referencia.
// La llanta es la imagen LCP del inicio: va con preload.
const HomeBento = async () =>
{
    const {whatsapp} = await getStoreSettings();

    return (
        <div className={styles.bento}>
            <section className={styles.wholesale} aria-labelledby="bento-wholesale">
                <Image src="/images/home/llanta.png" alt="" width={300} height={300} className={styles.wholesaleImage} preload sizes="300px"/>
                <div className={styles.fade} aria-hidden="true"/>
                <div className={styles.wholesaleCopy}>
                    <p className={styles.overline}>Para negocios y talleres</p>
                    <h1 id="bento-wholesale" className={styles.wholesaleTitle}>
                        Surte tu tienda
                        <em className={styles.wholesaleAccent}>con precio de mayorista</em>
                    </h1>
                    <p className={styles.wholesaleBody}>Compra 1 o compra 100: el precio por unidad baja solo en cada escala.</p>
                    <Button href="/catalogo">Ver escalas de precio</Button>
                </div>
                <p className={styles.glassStat}>
                    <strong>Hasta −16%</strong>
                    <span>comprando 12+ unidades</span>
                </p>
            </section>

            <Link href="/catalogo" className={styles.popular}>
                <Image src="/images/home/bateria.png" alt="" width={220} height={220} className={styles.popularImage} sizes="220px"/>
                <span className={styles.popularCopy}>
                    <span className={styles.overline}>Más pedidos</span>
                    <span className={styles.popularTitle}>Baterías esta semana</span>
                </span>
                <span className={styles.popularArrow} aria-hidden="true"><ArrowUpRight/></span>
            </Link>

            <section className={styles.help} aria-labelledby="bento-help">
                <div className={styles.helpCopy}>
                    <Image src="/images/home/asesores.svg" alt="" width={88} height={36}/>
                    <h2 id="bento-help" className={styles.helpTitle}>¿No sabes tu referencia?</h2>
                    <p className={styles.helpBody}>Mándanos foto de la llanta o la placa del carro y te decimos cuál es.</p>
                </div>
                <Button
                    href={buildWhatsAppLink(whatsapp.number, 'Hola, no sé qué referencia necesito. Te mando foto.')}
                    isExternal
                    variant="whatsapp"
                    icon={<WhatsApp/>}
                    isFullWidth
                >
                    Escríbenos
                </Button>
            </section>
        </div>
    );
};

export default HomeBento;
