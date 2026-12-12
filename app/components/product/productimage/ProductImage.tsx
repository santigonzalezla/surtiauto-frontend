'use client';

import Image from 'next/image';
import {useState} from 'react';
import {ShoppingBag} from 'lucide-react';
import styles from './productimage.module.css';

interface ProductImageProps
{
    src:        string | null | undefined;
    alt:        string;
    sizes:      string;
    isPreload?: boolean;   // solo la imagen LCP de la página (priority está deprecado en Next 16)
}

// Si el producto no tiene foto o la URL falla, muestra un respaldo en vez de una imagen rota
const ProductImage = ({src, alt, sizes, isPreload = false}: ProductImageProps) =>
{
    const [hasFailed, setHasFailed] = useState(false);

    if (!src || hasFailed)
        return (
            // Decorativo: el nombre del producto ya está en el texto de la tarjeta
            <div className={styles.fallback} aria-hidden="true">
                <ShoppingBag aria-hidden="true"/>
            </div>
        );

    return (
        <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            preload={isPreload}
            className={styles.image}
            onError={() => setHasFailed(true)}
            // Si la imagen falló antes de hidratar, onError ya no se dispara: se revisa al montar
            ref={imageElement => { if (imageElement?.complete && imageElement.naturalWidth === 0) setHasFailed(true); }}
        />
    );
};

export default ProductImage;
