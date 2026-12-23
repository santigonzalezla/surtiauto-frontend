// Enlaces del sitio agrupados como en el footer. Una sola fuente para el footer,
// el menú lateral de las páginas de contenido y el sitemap.

export interface SiteLink
{
    label: string;
    href:  string;
}

export interface SiteSection
{
    title:       string;
    links:       SiteLink[];
    isContent?:  boolean;   // páginas de texto (ayuda, empresa, legal): usan ContentPage y van al sitemap
}

export const SITE_SECTIONS: SiteSection[] = [
    {title: 'Tienda', links: [
        {label: 'Catálogo',            href: '/catalogo'},
        {label: 'Ofertas por volumen', href: '/catalogo?volumen=1'},
        {label: 'Categorías',          href: '/#categorias'},
    ]},
    {title: 'Ayuda', isContent: true, links: [
        {label: '¿Cómo comprar?',       href: '/ayuda/como-comprar'},
        {label: 'Envíos',               href: '/ayuda/envios'},
        {label: 'Cambios y garantías',  href: '/ayuda/garantias'},
        {label: 'Preguntas frecuentes', href: '/ayuda/preguntas-frecuentes'},
    ]},
    {title: 'Empresa', isContent: true, links: [
        {label: 'Quiénes somos', href: '/quienes-somos'},
        {label: 'Para negocios', href: '/para-negocios'},
        {label: 'Contacto',      href: '/contacto'},
    ]},
    {title: 'Legal', isContent: true, links: [
        {label: 'Términos y condiciones', href: '/legal/terminos'},
        {label: 'Tratamiento de datos',   href: '/legal/tratamiento-de-datos'},
        {label: 'Derecho de retracto',    href: '/legal/retracto'},
        {label: 'Política de cookies',    href: '/legal/cookies'},
    ]},
];

export const CONTENT_PATHS = SITE_SECTIONS.filter(siteSection => siteSection.isContent).flatMap(siteSection => siteSection.links.map(siteLink => siteLink.href));

export const findSectionByPath = (path: string): SiteSection | undefined =>
    SITE_SECTIONS.find(siteSection => siteSection.links.some(siteLink => siteLink.href === path));
