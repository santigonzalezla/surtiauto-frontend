'use client';

import {WhatsApp} from '@/app/components/svg';
import {trackWhatsAppContact} from '@/lib/analytics/track';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import styles from './whatsappfab.module.css';

// Botón flotante fijo: el canal de ayuda siempre a mano
const WhatsAppFab = ({whatsappNumber}: {whatsappNumber: string}) =>
(
    <a
        href={buildWhatsAppLink(whatsappNumber, 'Hola, necesito ayuda con un repuesto.')}
        className={styles.fab}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbenos por WhatsApp"
        onClick={() => trackWhatsAppContact('boton-flotante')}
    >
        <WhatsApp aria-hidden="true"/>
    </a>
);

export default WhatsAppFab;
