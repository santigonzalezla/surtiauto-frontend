import Link from 'next/link';
import CookiePreferencesButton from '@/app/components/consent/cookiepreferencesbutton/CookiePreferencesButton';
import Logo from '@/app/components/shared/logo/Logo';
import {SITE_SECTIONS} from '@/lib/site-links';
import type {BusinessDetails} from '@/lib/store-settings.util';
import styles from './footer.module.css';

// Fuera del render: React Compiler exige componentes puros (Date cambia en cada llamada)
const CURRENT_YEAR = new Date().getFullYear();

const Footer = ({business}: {business: BusinessDetails}) =>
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
                            {footerColumn.title === 'Legal' && <li><CookiePreferencesButton className={styles.linkButton}/></li>}
                        </ul>
                    </nav>
                ))}
            </div>
            <hr className={styles.divider}/>
            <div className={styles.bottom}>
                <p>© {CURRENT_YEAR} {business.legalName} · NIT {business.taxId}</p>
                <p>Pedidos por WhatsApp · Pagos en línea muy pronto</p>
            </div>
        </div>
    </footer>
);

export default Footer;
