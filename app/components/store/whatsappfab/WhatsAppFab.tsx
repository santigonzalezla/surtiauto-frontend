import {WhatsApp} from '@/app/components/svg';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import styles from './whatsappfab.module.css';

// Botón flotante fijo: el canal de ayuda siempre a mano
const WhatsAppFab = () =>
(
    <a
        href={buildWhatsAppLink('Hola, necesito ayuda con un repuesto.')}
        className={styles.fab}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbenos por WhatsApp"
    >
        <WhatsApp aria-hidden="true"/>
    </a>
);

export default WhatsAppFab;
