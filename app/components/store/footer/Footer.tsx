import Link from 'next/link';
import Logo from '@/app/components/shared/logo/Logo';
import styles from './footer.module.css';

interface FooterLink
{
    label: string;
    href:  string;
}

// Las rutas que aún no existen se construyen en esta misma fase (ayuda y legales)
const FOOTER_COLUMNS: {title: string; links: FooterLink[]}[] = [
    {title: 'Tienda', links: [
        {label: 'Catálogo',            href: '/catalogo'},
        {label: 'Ofertas por volumen', href: '/catalogo?orden=recommended'},
        {label: 'Categorías',          href: '/#categorias'},
    ]},
    {title: 'Ayuda', links: [
        {label: '¿Cómo comprar?',       href: '/ayuda/como-comprar'},
        {label: 'Envíos',               href: '/ayuda/envios'},
        {label: 'Cambios y garantías',  href: '/ayuda/garantias'},
        {label: 'Preguntas frecuentes', href: '/ayuda/preguntas-frecuentes'},
    ]},
    {title: 'Empresa', links: [
        {label: 'Quiénes somos', href: '/quienes-somos'},
        {label: 'Para negocios', href: '/para-negocios'},
        {label: 'Contacto',      href: '/contacto'},
    ]},
    {title: 'Legal', links: [
        {label: 'Términos',             href: '/legal/terminos'},
        {label: 'Tratamiento de datos', href: '/legal/tratamiento-de-datos'},
        {label: 'Derecho de retracto',  href: '/legal/retracto'},
    ]},
];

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
                {FOOTER_COLUMNS.map(footerColumn => (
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
                <p>© {CURRENT_YEAR} Surtiauto · NIT 000.000.000-0</p>
                <p>Pedidos por WhatsApp · Pagos en línea muy pronto</p>
            </div>
        </div>
    </footer>
);

export default Footer;
