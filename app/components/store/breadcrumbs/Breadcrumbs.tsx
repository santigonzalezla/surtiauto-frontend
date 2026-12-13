import Link from 'next/link';
import styles from './breadcrumbs.module.css';

export interface BreadcrumbItem
{
    label: string;
    href?: string;   // sin href = página actual
}

// Migas de pan visibles; su JSON-LD (BreadcrumbList) lo arma cada página con los mismos items
const Breadcrumbs = ({items}: {items: BreadcrumbItem[]}) =>
(
    <nav aria-label="Migas de pan">
        <ol className={styles.breadcrumb}>
            {items.map(breadcrumbItem => (
                <li key={breadcrumbItem.label} aria-current={breadcrumbItem.href ? undefined : 'page'}>
                    {breadcrumbItem.href ? <Link href={breadcrumbItem.href}>{breadcrumbItem.label}</Link> : breadcrumbItem.label}
                </li>
            ))}
        </ol>
    </nav>
);

export default Breadcrumbs;
