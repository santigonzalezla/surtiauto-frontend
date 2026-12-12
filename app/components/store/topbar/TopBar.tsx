import {Truck} from 'lucide-react';
import {WhatsApp} from '@/app/components/svg';
import {WHATSAPP_NUMBER} from '@/lib/constants';
import {buildWhatsAppLink, formatPhoneForDisplay} from '@/lib/whatsapp.util';
import styles from './topbar.module.css';

// El texto central sale de la configuración (announcementBar) para que el admin lo cambie
const TopBar = ({announcement}: {announcement?: string}) =>
(
    <div className={styles.bar}>
        <p className={styles.item}>
            <Truck aria-hidden="true"/>
            Envíos a toda Colombia
        </p>
        <p className={`${styles.item} ${styles.center}`}>
            <span className={styles.dot} aria-hidden="true"/>
            {announcement || 'Precio mayorista desde 4 unidades · aplica a todo el catálogo'}
        </p>
        <a href={buildWhatsAppLink()} className={styles.item} target="_blank" rel="noopener noreferrer">
            <WhatsApp aria-hidden="true"/>
            Asesoría: {formatPhoneForDisplay(WHATSAPP_NUMBER)}
        </a>
    </div>
);

export default TopBar;
