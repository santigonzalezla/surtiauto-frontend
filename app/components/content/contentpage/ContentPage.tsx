import Link from 'next/link';
import type {ReactNode} from 'react';
import JsonLd from '@/app/components/seo/jsonld/JsonLd';
import Breadcrumbs, {type BreadcrumbItem} from '@/app/components/store/breadcrumbs/Breadcrumbs';
import {WhatsApp} from '@/app/components/svg';
import Button from '@/app/components/ui/button/Button';
import {buildBreadcrumbJsonLd} from '@/lib/seo/jsonld';
import {findSectionByPath} from '@/lib/site-links';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import styles from './contentpage.module.css';

interface ContentPageProps
{
    path:       string;
    title:      string;
    lead:       string;
    updatedAt?: string;      // solo en los textos legales (dd/mm/aaaa)
    children:   ReactNode;
}

// Plantilla de ayuda, empresa y legales: migas, menú de la sección, texto y salida a WhatsApp.
// Todo en el servidor: es contenido que deben leer los buscadores y los asistentes de IA.
const ContentPage = ({path, title, lead, updatedAt, children}: ContentPageProps) =>
{
    const siteSection     = findSectionByPath(path);
    const breadcrumbItems: BreadcrumbItem[] = [{label: 'Inicio', href: '/'}, {label: title}];

    return (
        <div className={styles.page}>
            <JsonLd data={buildBreadcrumbJsonLd(breadcrumbItems, path)}/>

            <header className={styles.hero}>
                <div className={styles.container}>
                    <Breadcrumbs items={breadcrumbItems}/>
                    {siteSection && <p className={styles.eyebrow}>{siteSection.title}</p>}
                    <h1 className={styles.title}>{title}</h1>
                    <p className={styles.lead}>{lead}</p>
                    {updatedAt && <p className={styles.updatedAt}>Última actualización: {updatedAt}</p>}
                </div>
            </header>

            <div className={`${styles.container} ${styles.body}`}>
                {siteSection && (
                    <nav className={styles.sectionNav} aria-label={siteSection.title}>
                        <p className={styles.sectionNavTitle}>{siteSection.title}</p>
                        <ul className={styles.sectionNavList}>
                            {siteSection.links.map(siteLink => (
                                <li key={siteLink.href}>
                                    <Link href={siteLink.href} className={styles.sectionNavLink} aria-current={siteLink.href === path ? 'page' : undefined}>
                                        {siteLink.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}

                <article className={styles.prose}>{children}</article>

                <aside className={styles.helpCard} aria-labelledby="content-help-title">
                    <h2 id="content-help-title" className={styles.helpTitle}>¿Te quedó alguna duda?</h2>
                    <p className={styles.helpText}>Un asesor te responde por WhatsApp en horario de atención.</p>
                    <Button
                        href={buildWhatsAppLink(`Hola, tengo una pregunta sobre "${title}".`)}
                        isExternal
                        variant="dark"
                        icon={<WhatsApp/>}
                        isFullWidth
                    >
                        Escríbenos
                    </Button>
                </aside>
            </div>
        </div>
    );
};

export default ContentPage;
