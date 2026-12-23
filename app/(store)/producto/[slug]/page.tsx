import type {Metadata} from 'next';
import {notFound, permanentRedirect} from 'next/navigation';
import {ArrowUpRight} from 'lucide-react';
import ProductDetails, {type DetailPanel} from '@/app/components/product/productdetails/ProductDetails';
import ProductFit from '@/app/components/product/productfit/ProductFit';
import ProductGallery from '@/app/components/product/productgallery/ProductGallery';
import ProductPurchase from '@/app/components/product/productpurchase/ProductPurchase';
import ProductSpecs from '@/app/components/product/productspecs/ProductSpecs';
import JsonLd from '@/app/components/seo/jsonld/JsonLd';
import Breadcrumbs, {type BreadcrumbItem} from '@/app/components/store/breadcrumbs/Breadcrumbs';
import ProductRail from '@/app/components/store/productrail/ProductRail';
import {WhatsApp} from '@/app/components/svg';
import type {ProductCard, ProductDetail} from '@/app/interfaces/interfaces';
import {apiGet} from '@/lib/api';
import {SITE_NAME} from '@/lib/constants';
import {formatCOP} from '@/lib/format';
import {calculateDiscountPercent, findBestTier} from '@/lib/price-tier.util';
import {buildSpecRows} from '@/lib/product-detail.util';
import {buildBreadcrumbJsonLd, buildProductJsonLd} from '@/lib/seo/jsonld';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import {getStoreSettings} from '@/lib/store-settings';
import {fillHelpTemplate} from '@/lib/store-settings.util';
import styles from './page.module.css';

interface ProductPageProps
{
    params: Promise<{slug: string}>;
}

const MAX_SPEC_CHIPS     = 4;
const MAX_RELATED        = 8;
const DESCRIPTION_LENGTH = 155;

// Next deduplica este fetch entre generateMetadata y la página
const fetchProduct = (slug: string) => apiGet<ProductDetail>(`product/${encodeURIComponent(slug)}`, {tags: ['products']});

// Corta en la última palabra completa que cabe: nunca "ped…"
const truncateAtWord = (text: string, maxLength: number): string =>
{
    if (text.length <= maxLength) return text;
    const cutText = text.slice(0, maxLength - 1);
    return `${cutText.slice(0, cutText.lastIndexOf(' ')).replace(/[\s,.;:·]+$/, '')}…`;
};

// Descripción del producto + precio; la frase de envíos solo si cabe completa
const buildMetaDescription = (shortDescription: string, priceText: string): string =>
{
    const withShipping = `${shortDescription} ${priceText} Envíos a toda Colombia y pedido por WhatsApp.`;
    if (withShipping.length <= DESCRIPTION_LENGTH) return withShipping;
    const withPrice = `${shortDescription} ${priceText}`;
    return withPrice.length <= DESCRIPTION_LENGTH ? withPrice : truncateAtWord(withPrice, DESCRIPTION_LENGTH);
};

export async function generateMetadata({params}: ProductPageProps): Promise<Metadata>
{
    const {slug}  = await params;
    const product = await fetchProduct(slug);
    if (!product) return {title: 'Producto no encontrado', robots: {index: false}};

    const bestTier    = findBestTier(product.priceTiers);
    const priceText   = bestTier ? `Desde ${formatCOP(bestTier.unitPrice)} c/u llevando ${bestTier.minQuantity}+.` : `${formatCOP(product.basePrice)}.`;
    const description = buildMetaDescription(product.shortDescription, priceText);
    const path        = `/producto/${product.slug}`;
    const mainImage   = product.images[0] ?? product.mainImage;

    return {
        title:       product.name.toLowerCase().includes(product.brand.toLowerCase()) ? product.name : `${product.name} ${product.brand}`,
        description,
        alternates:  {canonical: path},
        openGraph:   {
            type:     'website',
            siteName: SITE_NAME,
            locale:   'es_CO',
            url:      path,
            title:    product.name,
            description,
            ...(mainImage && {images: [{url: mainImage.url, width: mainImage.width, height: mainImage.height, alt: mainImage.alt || product.name}]}),
        },
    };
}

// Ficha de producto (Figma PDP Desktop 11:551 y Mobile 17:209). Todo lo indexable sale del servidor;
// las islas cliente son la galería, la compra con escalas y las pestañas.
export default async function ProductPage({params}: ProductPageProps)
{
    const {slug}  = await params;
    const product = await fetchProduct(slug);

    // Slug viejo de un producto renombrado → 301 al actual; si no existe, 404 real
    if (!product)
    {
        const slugRedirect = await apiGet<{slug: string}>(`product/slug-redirect/${encodeURIComponent(slug)}`, {tags: ['products']});
        if (slugRedirect) permanentRedirect(`/producto/${slugRedirect.slug}`);
        notFound();
    }

    const featuredProducts = await apiGet<ProductCard[]>('product/featured', {tags: ['products']});
    const relatedProducts  = (featuredProducts ?? []).filter(featuredProduct => featuredProduct.id !== product.id).slice(0, MAX_RELATED);

    const productPath     = `/producto/${product.slug}`;
    const breadcrumbItems: BreadcrumbItem[] = [
        {label: 'Inicio', href: '/'},
        {label: product.category.name, href: `/categoria/${product.category.slug}`},
        {label: product.name},
    ];

    const specRows        = buildSpecRows(product);
    const specChips       = specRows.filter(specRow => !specRow.isCode).slice(0, MAX_SPEC_CHIPS);
    const bestTier        = findBestTier(product.priceTiers);
    const discountPercent = bestTier ? calculateDiscountPercent(product.basePrice, bestTier.unitPrice) : 0;
    const images          = product.images.length > 0 ? product.images : product.mainImage ? [product.mainImage] : [];
    const {whatsapp}      = await getStoreSettings();
    const helpMessage     = fillHelpTemplate(whatsapp.helpTemplate, `${product.name} (${product.sku})`);

    const detailPanels: DetailPanel[] = [
        ...(specRows.length > 0 ? [{id: 'especificaciones', label: 'Especificaciones', content: <ProductSpecs specRows={specRows}/>}] : []),
        {
            id:      'descripcion',
            label:   'Descripción',
            content: product.description
                // HTML sanitizado en el backend con lista blanca de etiquetas (@RichText)
                ? <div className={styles.richText} dangerouslySetInnerHTML={{__html: product.description}}/>
                : <p className={styles.richText}>{product.shortDescription}</p>,
        },
        {
            id:      'envio',
            label:   'Envío y garantía',
            content: (
                <ul className={styles.infoList}>
                    <li><strong>Envíos a toda Colombia.</strong> Pides por WhatsApp y te confirmamos disponibilidad, costo y tiempo de envío antes de pagar.</li>
                    <li><strong>Garantía.</strong> Por defecto de fábrica, según las condiciones del fabricante.</li>
                    <li><strong>Derecho de retracto.</strong> Tienes 5 días hábiles desde que recibes el pedido (Ley 1480 de 2011).</li>
                </ul>
            ),
        },
        ...(product.faqs.length > 0 ? [{
            id:      'preguntas',
            label:   'Preguntas frecuentes',
            content: (
                <dl className={styles.faqs}>
                    {product.faqs.map(productFaq => (
                        <div key={productFaq.question} className={styles.faq}>
                            <dt>{productFaq.question}</dt>
                            <dd>{productFaq.answer}</dd>
                        </div>
                    ))}
                </dl>
            ),
        }] : []),
    ];

    return (
        <div className={styles.page}>
            <JsonLd data={[buildProductJsonLd(product), buildBreadcrumbJsonLd(breadcrumbItems, productPath)]}/>

            <section className={styles.hero}>
                <div className={styles.container}>
                    <div className={styles.breadcrumbs}><Breadcrumbs items={breadcrumbItems}/></div>

                    <div className={styles.columns}>
                        <ProductGallery
                            images={images}
                            productName={product.name}
                            discountLabel={bestTier && discountPercent > 0 ? `−${discountPercent}% comprando ${bestTier.minQuantity}+` : null}
                            isFeatured={product.isFeatured}
                        />

                        <div className={styles.buyColumn}>
                            <p className={styles.overline}>{product.brand} · {product.category.name}</p>
                            <h1 className={styles.name}>{product.name}</h1>

                            {specChips.length > 0 && (
                                <ul className={styles.specChips} aria-label="Datos clave">
                                    {specChips.map(specChip => <li key={specChip.label} className={styles.specChip}>{specChip.label} {specChip.value}</li>)}
                                </ul>
                            )}

                            {product.shortDescription && <p className={styles.shortDescription}>{product.shortDescription}</p>}

                            <ProductPurchase product={product}/>

                            <a href={buildWhatsAppLink(whatsapp.number, helpMessage)} target="_blank" rel="noopener noreferrer" className={styles.help}>
                                <WhatsApp aria-hidden="true" className={styles.helpIcon}/>
                                <span className={styles.helpText}>¿No sabes si le sirve a tu carro? Escríbenos con tu placa.</span>
                                <span className={styles.helpAction}>Preguntar <ArrowUpRight aria-hidden="true"/></span>
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.detailsBand} aria-label="Detalles del producto">
                <div className={`${styles.container} ${styles.detailsGrid}`}>
                    <ProductDetails panels={detailPanels}/>
                    <ProductFit fitments={product.fitments} productName={product.name} sku={product.sku}/>
                </div>
            </section>

            {relatedProducts.length > 0 && (
                <div className={`${styles.container} ${styles.related}`}>
                    <ProductRail id="related-products" title="Completa el pedido" products={relatedProducts} link={{label: 'Ver catálogo', href: '/catalogo'}}/>
                </div>
            )}
        </div>
    );
}
