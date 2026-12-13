import Link from 'next/link';
import Logo from '@/app/components/shared/logo/Logo';
import {BUSINESS_INFO} from '@/lib/business-info';
import {SITE_SECTIONS} from '@/lib/site-links';
import styles from './footer.module.css';

// Fuera del render: React Compiler exige componentes puros (Date cambia en cada llamada)
const CURRENT_YEAR = new Date().getFullYear();

const Footer = () =>
(
    <footer className={styles.footer}>
        <div className={styles.inner}>
            <div className={styles.columns}>
                <div className={styles.brand}>
                    <Logo tone="dark"/>
                    <p className={styles.tagline}>
                        Tu proveedor para surtir el negocio o cambiarle las llantas al carro. Precio mayorista desde 4 unidades.
                    </p>
                </div>
                {SITE_SECTIONS.map(footerColumn => (
                    <nav key={footerColumn.title} className={styles.column} aria-label={footerColumn.title}>
                        <p className={styles.columnTitle}>{footerColumn.title}</p>
                        <ul className={styles.links}>
                            {footerColumn.links.map(footerLink => (
                                <li key={footerLink.href}><Link href={footerLink.href}>{footerLink.label}</Link></li>
                            ))}
                        </ul>
                    </nav>
                ))}
            </div>
            <hr className={styles.divider}/>
            <div className={styles.bottom}>
                <p>© {CURRENT_YEAR} {BUSINESS_INFO.legalName} · NIT {BUSINESS_INFO.taxId}</p>
                <p>Pedidos por WhatsApp · Pagos en línea muy pronto</p>
            </div>
        </div>
    </footer>
);

export default Footer;
