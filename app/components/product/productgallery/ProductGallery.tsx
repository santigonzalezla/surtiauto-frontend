'use client';

import {useState} from 'react';
import {Share2} from 'lucide-react';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import Badge from '@/app/components/ui/badge/Badge';
import type {ProductImage as ProductImageData} from '@/app/interfaces/interfaces';
import {notify} from '@/lib/notify';
import styles from './productgallery.module.css';

interface ProductGalleryProps
{
    images:        ProductImageData[];
    productName:   string;
    discountLabel: string | null;   // "−16% comprando 12+"
    isFeatured:    boolean;
}

// Galería (Figma Galería): miniaturas a la izquierda en escritorio y puntos sobre la foto en móvil.
// La primera foto es la imagen LCP: va con preload.
const ProductGallery = ({images, productName, discountLabel, isFeatured}: ProductGalleryProps) =>
{
    const [activeIndex, setActiveIndex] = useState(0);
    const activeImage = images[activeIndex];
    const hasSeveral  = images.length > 1;

    // Compartir nativo en el celular (WhatsApp, Instagram…); en escritorio copia el enlace
    const handleShare = async () =>
    {
        const shareData = {title: productName, url: window.location.href};
        try
        {
            if (navigator.share) await navigator.share(shareData);
            else
            {
                await navigator.clipboard.writeText(shareData.url);
                notify.success('Enlace copiado');
            }
        }
        catch (shareError)
        {
            // Cerrar el menú de compartir no es un error
            if ((shareError as DOMException).name !== 'AbortError') notify.error('No pudimos compartir el enlace');
        }
    };

    return (
        <div className={styles.gallery} data-has-thumbnails={hasSeveral}>
            {hasSeveral && (
                <ul className={styles.thumbnails} aria-label="Fotos del producto">
                    {images.map((productImage, imageIndex) => (
                        <li key={productImage.id}>
                            <button
                                type="button"
                                className={styles.thumbnail}
                                aria-pressed={imageIndex === activeIndex}
                                aria-label={`Ver foto ${imageIndex + 1} de ${images.length}`}
                                onClick={() => setActiveIndex(imageIndex)}
                            >
                                <ProductImage src={productImage.url} alt="" sizes="84px"/>
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <div className={styles.main} data-fly-source="">
                <ProductImage src={activeImage?.url} alt={activeImage?.alt || productName} sizes="(max-width: 768px) 100vw, 600px" isPreload={activeIndex === 0}/>

                {(discountLabel || isFeatured) && (
                    <span className={styles.badges}>
                        {discountLabel && <Badge>{discountLabel}</Badge>}
                        {isFeatured && <Badge tone="glass">Destacado</Badge>}
                    </span>
                )}

                <button type="button" className={styles.share} onClick={handleShare} aria-label="Compartir producto">
                    <Share2 aria-hidden="true"/>
                </button>

                {hasSeveral && (
                    <span className={styles.dots}>
                        {images.map((productImage, imageIndex) => (
                            <button
                                key={productImage.id}
                                type="button"
                                className={styles.dot}
                                aria-pressed={imageIndex === activeIndex}
                                aria-label={`Ver foto ${imageIndex + 1} de ${images.length}`}
                                onClick={() => setActiveIndex(imageIndex)}
                            />
                        ))}
                    </span>
                )}
            </div>
        </div>
    );
};

export default ProductGallery;
