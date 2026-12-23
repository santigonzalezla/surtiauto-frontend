import Button from '@/app/components/ui/button/Button';
import {WhatsApp} from '@/app/components/svg';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import {getStoreSettings} from '@/lib/store-settings';
import styles from './helpband.module.css';

// Banda naranja de ayuda: el texto va en marino (nunca blanco sobre naranja)
const HelpBand = async () =>
{
    const {whatsapp} = await getStoreSettings();

    return (
        <section className={styles.band} aria-labelledby="help-band-title">
            <span className={styles.avatar} aria-hidden="true"><WhatsApp/></span>
            <div className={styles.copy}>
                <h2 id="help-band-title" className={styles.title}>¿No sabes qué referencia necesitas?</h2>
                <p className={styles.body}>Escríbenos con la foto de la llanta o la placa del carro y un asesor te dice cuál es.</p>
            </div>
            <div className={styles.actions}>
                <Button
                    href={buildWhatsAppLink(whatsapp.number, 'Hola, quiero hablar con un asesor.')}
                    isExternal
                    variant="dark"
                    size="large"
                    icon={<WhatsApp/>}
                >
                    Hablar con un asesor
                </Button>
                <Button href={`tel:+${whatsapp.number}`} variant="secondary" size="large">Llamar</Button>
            </div>
        </section>
    );
};

export default HelpBand;
