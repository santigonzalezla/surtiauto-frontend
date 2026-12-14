import type {ReactNode} from 'react';
import styles from './pageheader.module.css';

interface PageHeaderProps
{
    title:     string;
    subtitle?: ReactNode;
    actions?:  ReactNode;
}

// Encabezado de cada pantalla del panel: título, resumen y acciones a la derecha
const PageHeader = ({title, subtitle, actions}: PageHeaderProps) =>
(
    <header className={styles.header}>
        <div className={styles.text}>
            <h1 className={styles.title}>{title}</h1>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
    </header>
);

export default PageHeader;
