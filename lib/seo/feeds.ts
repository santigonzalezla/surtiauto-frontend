import type {ProductFeedSource} from '@/app/interfaces/interfaces';
import {SITE_DESCRIPTION, SITE_NAME, SITE_URL} from '@/lib/constants';
import {toAbsoluteUrl} from '@/lib/seo/jsonld';

// Un solo modelo para los tres feeds (Google Merchant, catálogo de Meta y OpenAI): mismo precio que la ficha y el JSON-LD
export interface FeedItem
{
    id:                   string;
    title:                string;
    description:          string;
    url:                  string;
    imageUrl:             string;
    additionalImageUrls:  string[];
    brand:                string;
    gtin:                 string | null;
    mpn:                  string | null;
    productType:          string;
    isInStock:            boolean;
    price:                string;        // "123000 COP": el precio normal
    salePrice:            string | null; // el precio de 1 unidad cuando hay precio tachado
    updatedAt:            string;
}

const ADDITIONAL_IMAGES_LIMIT = 4;

const toCopAmount = (amount: number): string => `${Math.round(amount)} COP`;

// Google exige foto: un producto sin imagen saldría rechazado, así que no entra hasta que tenga una
export const hasFeedImage = (product: ProductFeedSource): boolean => product.imageUrls.length > 0;

export const toFeedItem = (product: ProductFeedSource): FeedItem =>
{
    const hasStrikethroughPrice = product.compareAtPrice !== null && product.compareAtPrice > product.basePrice;
    const [mainImage, ...extraImages] = product.imageUrls;

    return {
        id:                  product.sku,
        title:               product.name,
        description:         product.shortDescription || product.name,
        url:                 toAbsoluteUrl(`/producto/${product.slug}`),
        imageUrl:            toAbsoluteUrl(mainImage),
        additionalImageUrls: extraImages.slice(0, ADDITIONAL_IMAGES_LIMIT).map(toAbsoluteUrl),
        brand:               product.brand,
        gtin:                product.gtin,
        mpn:                 product.reference,
        productType:         product.category.name,
        isInStock:           product.stock > 0,
        price:               toCopAmount(hasStrikethroughPrice ? product.compareAtPrice! : product.basePrice),
        salePrice:           hasStrikethroughPrice ? toCopAmount(product.basePrice) : null,
        updatedAt:           product.updatedAt,
    };
};

// ─── GOOGLE MERCHANT CENTER (RSS 2.0 con g:, también lo lee Meta) ──────────────

const escapeXml = (text: string): string =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const xmlTag = (tagName: string, value: string | null): string => (value ? `<${tagName}>${escapeXml(value)}</${tagName}>` : '');

const toGoogleItem = (feedItem: FeedItem): string =>
{
    // Sin GTIN ni referencia del fabricante, Google pide declararlo para no rechazar el producto
    const hasIdentifier = Boolean(feedItem.gtin || feedItem.mpn);

    return [
        '<item>',
        xmlTag('g:id', feedItem.id),
        xmlTag('g:title', feedItem.title),
        xmlTag('g:description', feedItem.description),
        xmlTag('g:link', feedItem.url),
        xmlTag('g:image_link', feedItem.imageUrl),
        ...feedItem.additionalImageUrls.map(imageUrl => xmlTag('g:additional_image_link', imageUrl)),
        xmlTag('g:availability', feedItem.isInStock ? 'in_stock' : 'out_of_stock'),
        xmlTag('g:price', feedItem.price),
        xmlTag('g:sale_price', feedItem.salePrice),
        xmlTag('g:condition', 'new'),
        xmlTag('g:brand', feedItem.brand),
        xmlTag('g:gtin', feedItem.gtin),
        xmlTag('g:mpn', feedItem.mpn),
        hasIdentifier ? '' : xmlTag('g:identifier_exists', 'no'),
        xmlTag('g:product_type', feedItem.productType),
        '</item>',
    ].filter(Boolean).join('');
};

export const buildGoogleFeed = (feedItems: FeedItem[]): string =>
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>'
    + xmlTag('title', SITE_NAME) + xmlTag('link', SITE_URL) + xmlTag('description', SITE_DESCRIPTION)
    + feedItems.map(toGoogleItem).join('\n')
    + '</channel></rss>\n';

// ─── OPENAI (ChatGPT Business Hub, JSONL: un producto por línea) ───────────────

export const buildOpenAiFeed = (feedItems: FeedItem[]): string =>
    feedItems.map(feedItem => JSON.stringify({
        item_id:          feedItem.id,
        title:            feedItem.title,
        description:      feedItem.description,
        url:              feedItem.url,
        brand:            feedItem.brand,
        seller_name:      SITE_NAME,
        image_url:        feedItem.imageUrl,
        availability:     feedItem.isInStock ? 'in_stock' : 'out_of_stock',
        price:            feedItem.salePrice ?? feedItem.price,
        target_countries: ['CO'],
        store_country:    'CO',
        ...(feedItem.gtin && {gtin: feedItem.gtin}),
        ...(feedItem.mpn && {mpn: feedItem.mpn}),
    })).join('\n') + '\n';
