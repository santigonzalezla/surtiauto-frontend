import type {BreadcrumbItem} from '@/app/components/store/breadcrumbs/Breadcrumbs';
import type {ProductDetail} from '@/app/interfaces/interfaces';
import {SITE_DESCRIPTION, SITE_NAME, SITE_URL} from '@/lib/constants';
import {formatFitment} from '@/lib/product-detail.util';
import {isPendingValue, type StoreSettings} from '@/lib/store-settings.util';

const MAX_FITMENTS_IN_JSONLD = 20;

// Las fotos del seed son rutas locales; las de R2 ya son absolutas (new URL respeta ambas)
export const toAbsoluteUrl = (path: string): string => new URL(path, SITE_URL).toString();

// Product + Offer con escalas (skill frontend-seo). El precio del Offer es el de 1 unidad:
// el mismo que se ve en la ficha y el que va a Merchant Center.
export const buildProductJsonLd = (product: ProductDetail) =>
{
    const productUrl = toAbsoluteUrl(`/producto/${product.slug}`);

    return {
        '@context':  'https://schema.org',
        '@type':     'Product',
        '@id':       `${productUrl}#product`,
        name:        product.name,
        description: product.description ?? product.shortDescription,
        image:       product.images.map(productImage => toAbsoluteUrl(productImage.url)),
        sku:         product.sku,
        ...(product.reference && {mpn: product.reference}),
        ...(product.gtin && {gtin: product.gtin}),
        brand:       {'@type': 'Brand', name: product.brand},
        category:    product.category.name,
        ...(product.fitments.length > 0 && {
            isAccessoryOrSparePartFor: product.fitments.slice(0, MAX_FITMENTS_IN_JSONLD).map(fitment => ({'@type': 'Car', name: formatFitment(fitment)})),
        }),
        offers: {
            '@type':       'Offer',
            url:           productUrl,
            priceCurrency: 'COP',
            price:         String(product.basePrice),
            availability:  product.isInStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller:        {'@id': `${toAbsoluteUrl('/')}#organization`},
            // Google no documenta las escalas: validar en el Rich Results Test y quitar si toma otro precio
            ...(product.priceTiers.length > 0 && {
                priceSpecification: product.priceTiers.map(priceTier => ({
                    '@type':          'UnitPriceSpecification',
                    price:            priceTier.unitPrice,
                    priceCurrency:    'COP',
                    eligibleQuantity: {'@type': 'QuantitativeValue', minValue: priceTier.minQuantity, unitCode: 'C62'},
                })),
            }),
        },
    };
};

// Mismos items que las migas visibles; la página actual va sin enlace
export const buildBreadcrumbJsonLd = (breadcrumbItems: BreadcrumbItem[], currentPath: string) => ({
    '@context':      'https://schema.org',
    '@type':         'BreadcrumbList',
    itemListElement: breadcrumbItems.map((breadcrumbItem, itemIndex) => ({
        '@type':  'ListItem',
        position: itemIndex + 1,
        name:     breadcrumbItem.label,
        item:     toAbsoluteUrl(breadcrumbItem.href ?? currentPath),
    })),
});

// ─── MARCA (layout de la tienda) ───────────────────────────────────────────────
// Una sola entidad en todas partes: mismo nombre, teléfono y redes que el Perfil de Negocio.

const RETURN_WINDOW_DAYS = 5;   // derecho de retracto, Ley 1480 de 2011

export const buildOrganizationJsonLd = ({business, socialLinks: socialLinkSettings, whatsapp}: StoreSettings) =>
{
    const socialLinks = Object.values(socialLinkSettings).filter((socialLink): socialLink is string => Boolean(socialLink));
    // Con dirección (ya entregada por el cliente) es una tienda física (AutoPartsStore); si no, una organización que vende en línea
    const hasStore    = !isPendingValue(business.address);

    return {
        '@context': 'https://schema.org',
        '@type':    hasStore ? 'AutoPartsStore' : 'Organization',
        '@id':      `${toAbsoluteUrl('/')}#organization`,
        name:       SITE_NAME,
        url:        toAbsoluteUrl('/'),
        logo:       toAbsoluteUrl('/icon.svg'),
        description: SITE_DESCRIPTION,
        telephone:  `+${whatsapp.number}`,
        ...(socialLinks.length > 0 && {sameAs: socialLinks}),
        ...(hasStore && {
            address: {'@type': 'PostalAddress', streetAddress: business.address, addressLocality: business.city, addressCountry: 'CO'},
        }),
        contactPoint: {'@type': 'ContactPoint', contactType: 'sales', telephone: `+${whatsapp.number}`, areaServed: 'CO', availableLanguage: 'es'},
        hasMerchantReturnPolicy: {
            '@type':              'MerchantReturnPolicy',
            applicableCountry:    'CO',
            returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
            merchantReturnDays:   RETURN_WINDOW_DAYS,
        },
    };
};

// WebSite solo con nombre (Google ya no muestra la caja de búsqueda del sitio)
export const buildWebSiteJsonLd = () => ({
    '@context': 'https://schema.org',
    '@type':    'WebSite',
    '@id':      `${toAbsoluteUrl('/')}#website`,
    name:       SITE_NAME,
    url:        toAbsoluteUrl('/'),
    publisher:  {'@id': `${toAbsoluteUrl('/')}#organization`},
});

// ─── PREGUNTAS FRECUENTES ──────────────────────────────────────────────────────
// Google ya casi no muestra el resultado enriquecido de FAQ, pero los asistentes de IA sí leen este marcado

export interface FaqItem
{
    question: string;
    answer:   string;
}

export const buildFaqPageJsonLd = (faqItems: FaqItem[]) => ({
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    mainEntity: faqItems.map(faqItem => ({
        '@type':        'Question',
        name:           faqItem.question,
        acceptedAnswer: {'@type': 'Answer', text: faqItem.answer},
    })),
});
