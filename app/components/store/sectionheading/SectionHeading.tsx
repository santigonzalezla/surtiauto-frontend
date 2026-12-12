import Link from 'next/link';
import type {ReactNode} from 'react';
import {ArrowUpRight} from 'lucide-react';
import styles from './sectionheading.module.css';

interface SectionHeadingProps
{
    id:        string;
    title:     string;
    subtitle?: string;
    aside?:    ReactNode;   // badge junto al título
    link?:     {label: string; href: string};
}

// Encabezado de rieles y bloques del inicio: título, badge opcional y "Ver todo"
const SectionHeading = ({id, title, subtitle, aside, link}: SectionHeadingProps) =>
(
    <div className={styles.heading}>
        <div className={styles.titleGroup}>
            <div className={styles.titleRow}>
                <h2 id={id} className={styles.title}>{title}</h2>
                {aside}
            </div>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {link && (
            <Link href={link.href} className={styles.link}>
                {link.label}
                <ArrowUpRight aria-hidden="true"/>
            </Link>
        )}
    </div>
);

export default SectionHeading;
