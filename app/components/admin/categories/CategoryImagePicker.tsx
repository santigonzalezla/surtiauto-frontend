'use client';

import {useState} from 'react';
import Image from 'next/image';
import {Check, ImageIcon} from 'lucide-react';
import {useFetch} from '@/hooks/useFetch';
import type {AdminProductCard, Paginated} from '@/app/interfaces/interfaces';
import styles from './categoryimagepicker.module.css';

interface CategoryImagePickerProps
{
    categorySlug: string | null;   // null = categoría nueva, todavía sin productos
    imageUrl:     string;
    onChange:     (imageUrl: string) => void;
}

// Imagen de la categoría (menú y home): se elige entre las fotos de sus productos, así no hace falta
// subir otra. Se guarda con "Guardar".
const CategoryImagePicker = ({categorySlug, imageUrl, onChange}: CategoryImagePickerProps) =>
{
    const [isPicking, setIsPicking] = useState(false);
    const {data: productPage, isLoading} = useFetch<Paginated<AdminProductCard>>(
        `admin/product?category=${categorySlug ?? ''}&limit=24&sort=newest`,
        {immediate: isPicking && Boolean(categorySlug)},
    );
    const photos = [...new Map((productPage?.data ?? [])
        .filter(product => product.mainImage)
        .map(product => [product.mainImage!.url, {url: product.mainImage!.url, name: product.name}])).values()];

    return (
        <div className={styles.picker}>
            <div className={styles.preview}>
                {imageUrl
                    ? <Image src={imageUrl} alt="Imagen actual de la categoría" fill sizes="372px" className={styles.photo}/>
                    : <span className={styles.empty}><ImageIcon aria-hidden="true"/> Sin imagen</span>}
            </div>

            <div className={styles.actions}>
                {categorySlug
                    ? (
                        <button type="button" className={styles.link} onClick={() => setIsPicking(!isPicking)} aria-expanded={isPicking}>
                            {isPicking ? 'Cerrar fotos' : 'Elegir de sus productos'}
                        </button>
                    )
                    : <p className={styles.hint}>Crea la categoría y luego elige una foto de sus productos.</p>}
                {imageUrl && <button type="button" className={styles.link} onClick={() => onChange('')}>Quitar imagen</button>}
            </div>

            {isPicking && (
                isLoading && photos.length === 0
                    ? <p className={styles.hint}>Cargando fotos…</p>
                    : photos.length === 0
                        ? <p className={styles.hint}>Esta categoría todavía no tiene productos con foto.</p>
                        : (
                            <ul className={styles.grid} aria-label="Fotos de los productos de la categoría">
                                {photos.map(photo => (
                                    <li key={photo.url}>
                                        <button
                                            type="button"
                                            className={styles.option}
                                            onClick={() => { onChange(photo.url); setIsPicking(false); }}
                                            aria-pressed={photo.url === imageUrl}
                                            aria-label={`Usar la foto de ${photo.name}`}
                                        >
                                            <Image src={photo.url} alt="" fill sizes="80px" className={styles.photo}/>
                                            {photo.url === imageUrl && <span className={styles.check}><Check aria-hidden="true"/></span>}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )
            )}
        </div>
    );
};

export default CategoryImagePicker;
