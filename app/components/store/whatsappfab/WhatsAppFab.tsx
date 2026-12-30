'use client';

import {usePathname} from 'next/navigation';
import {WhatsApp} from '@/app/components/svg';
import {trackWhatsAppContact} from '@/lib/analytics/track';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import styles from './whatsappfab.module.css';

// En el carrito sobra: ya está "Pedir por WhatsApp" y el flotante tapaba ese botón
const HIDDEN_PATHS = ['/carrito'];

// Botón flotante fijo: el canal de ayuda siempre a mano
const WhatsAppFab = ({whatsappNumber}: {whatsappNumber: string}) =>
{
    const pathname = usePathname();
    if (HIDDEN_PATHS.includes(pathname)) return null;

    return (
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
};

export default WhatsAppFab;
