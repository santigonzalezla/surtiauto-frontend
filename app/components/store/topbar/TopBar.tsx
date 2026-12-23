import {Truck} from 'lucide-react';
import {WhatsApp} from '@/app/components/svg';
import {buildWhatsAppLink, formatPhoneForDisplay} from '@/lib/whatsapp.util';
import styles from './topbar.module.css';

interface TopBarProps
{
    announcement?:  string;
    whatsappNumber: string;
}

// El texto central y el número salen de la configuración para que el admin los cambie
const TopBar = ({announcement, whatsappNumber}: TopBarProps) =>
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
        <a href={buildWhatsAppLink(whatsappNumber)} className={styles.item} target="_blank" rel="noopener noreferrer">
            <WhatsApp aria-hidden="true"/>
            Asesoría: {formatPhoneForDisplay(whatsappNumber)}
        </a>
    </div>
);

export default TopBar;
