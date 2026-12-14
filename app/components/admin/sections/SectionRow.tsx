import Link from 'next/link';
import type {ReactNode, Ref} from 'react';
import {ChevronRight} from 'lucide-react';
import styles from './sectionrow.module.css';

interface SectionRowProps
{
    icon:         ReactNode;
    title:        string;
    summary:      string;
    pill?:        string;        // fechas, "Fija", "Oculta"
    href?:        string;        // abre el editor (toda la fila es el enlace)
    handle?:      ReactNode;     // agarradera para reordenar
    control?:     ReactNode;     // interruptor de visible
    isFixed?:     boolean;       // bloque de la página: fondo gris
    isDimmed?:    boolean;       // oculta o vencida
    isDragging?:  boolean;
    rowRef?:      Ref<HTMLLIElement>;
}

// Fila de la lista de Secciones (SectionRow del Figma): agarradera, ícono del tipo, título, resumen,
// fechas, interruptor y acceso al editor
const SectionRow = ({icon, title, summary, pill, href, handle, control, isFixed = false, isDimmed = false, isDragging = false, rowRef}: SectionRowProps) =>
(
    <li ref={rowRef} className={styles.row} data-fixed={isFixed} data-dimmed={isDimmed} data-dragging={isDragging} data-handle={!!handle} data-link={!!href}>
        {handle && <span className={styles.handle}>{handle}</span>}
        <span className={styles.tile}>{icon}</span>
        <span className={styles.text}>
            {href
                ? <Link href={href} className={styles.title}>{title}</Link>
                : <span className={styles.title}>{title}</span>}
            <span className={styles.summary}>{summary}</span>
        </span>
        {pill && <span className={styles.pill}>{pill}</span>}
        {control && <span className={styles.control}>{control}</span>}
        {href && <ChevronRight className={styles.chevron} aria-hidden="true"/>}
    </li>
);

export default SectionRow;
