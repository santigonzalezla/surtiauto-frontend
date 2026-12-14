import type {ReactNode} from 'react';
import styles from './overline.module.css';

interface OverlineProps
{
    children: ReactNode;
    icon?:    ReactNode;
    tone?:    'accent' | 'muted' | 'danger';
}

// Antetítulo en mono de los bloques del inicio ("Oferta relámpago · hasta el 15 dic")
const Overline = ({children, icon, tone = 'accent'}: OverlineProps) =>
(
    <p className={styles.overline} data-tone={tone}>
        {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
        {children}
    </p>
);

export default Overline;
