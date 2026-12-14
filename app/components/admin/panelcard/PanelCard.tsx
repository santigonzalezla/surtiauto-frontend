import type {ReactNode} from 'react';
import styles from './panelcard.module.css';

interface PanelCardProps
{
    children:   ReactNode;
    title?:     string;
    subtitle?:  ReactNode;
    action?:    ReactNode;   // enlace o botón a la derecha del título ("Ver tabla", "Ver todos")
    className?: string;
    as?:        'section' | 'div';
}

// Tarjeta blanca del panel: todas las pantallas del admin agrupan su contenido así
const PanelCard = ({children, title, subtitle, action, className = '', as: Tag = 'section'}: PanelCardProps) =>
(
    <Tag className={`${styles.card} ${className}`}>
        {(title || action) && (
            <header className={styles.header}>
                <div className={styles.heading}>
                    {title && <h2 className={styles.title}>{title}</h2>}
                    {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                </div>
                {action}
            </header>
        )}
        {children}
    </Tag>
);

export default PanelCard;
