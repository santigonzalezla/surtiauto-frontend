import type {BreadcrumbItem} from '@/app/components/store/breadcrumbs/Breadcrumbs';
import type {ProductDetail} from '@/app/interfaces/interfaces';
import {SITE_URL} from '@/lib/constants';
import {formatFitment} from '@/lib/product-detail.util';

const MAX_FITMENTS_IN_JSONLD = 20;

const toAbsoluteUrl = (path: string): string => new URL(path, SITE_URL).toString();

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
        image:       product.images.map(productImage => productImage.url),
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
