'use client';

import {useEffect, useRef, useState, type ChangeEvent, type DragEvent} from 'react';
import Image from 'next/image';
import {ChevronLeft, ChevronRight, Plus, Trash2} from 'lucide-react';
import {useFetch} from '@/hooks/useFetch';
import {notify, notifyApiError} from '@/lib/notify';
import {moveItem} from '@/lib/admin-sections.util';
import type {ProductImage} from '@/app/interfaces/interfaces';
import styles from './imagemanager.module.css';

const MAX_IMAGES     = 12;                 // mismo tope del backend (MAX_IMAGES_PER_PRODUCT)
const MAX_FILE_BYTES = 8 * 1024 * 1024;    // mismo límite del interceptor de subida
const ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp';

interface ImageManagerProps
{
    productId:   string;
    productName: string;
    images:      ProductImage[];
    onChange:    (images: ProductImage[]) => void;
    error?:      string;
}

// Fotos del producto: se guardan al momento (no esperan a "Guardar cambios"). La primera es la portada.
// Se ordenan arrastrando o con las flechas de cada foto.
const ImageManager = ({productId, productName, images, onChange, error}: ImageManagerProps) =>
{
    const fileInputRef                    = useRef<HTMLInputElement>(null);
    const [draggedId, setDraggedId]       = useState<string | null>(null);
    const [uploadingCount, setUploading]  = useState(0);

    const {execute: uploadImage, error: uploadError} = useFetch<ProductImage>(`admin/product/${productId}/image`, {method: 'POST', isFormData: true, immediate: false});
    const {execute: saveOrder}   = useFetch<{message: string}>(`admin/product/${productId}/image/order`, {method: 'PATCH', immediate: false});
    const {execute: deleteImage, error: deleteError} = useFetch<{message: string}>('admin/product', {method: 'DELETE', immediate: false});

    // El backend explica el motivo (formato, tamaño, subida no disponible): se muestra tal cual
    useEffect(() => { if (uploadError) notifyApiError(uploadError); }, [uploadError]);
    useEffect(() => { if (deleteError) notifyApiError(deleteError); }, [deleteError]);

    const persistOrder = async (orderedImages: ProductImage[]) =>
    {
        const previousImages = images;
        onChange(orderedImages);
        const result = await saveOrder({body: {imageIds: orderedImages.map(image => image.id)}});
        if (result) return;
        onChange(previousImages);
        notify.error('No pudimos guardar el orden de las fotos', 'Intenta de nuevo en unos segundos.');
    };

    const handleFiles = async (changeEvent: ChangeEvent<HTMLInputElement>) =>
    {
        const files = [...(changeEvent.target.files ?? [])];
        changeEvent.target.value = '';
        const room          = MAX_IMAGES - images.length;
        const tooBig        = files.filter(file => file.size > MAX_FILE_BYTES);
        const filesToUpload = files.filter(file => file.size <= MAX_FILE_BYTES).slice(0, room);

        if (tooBig.length) notify.error(`${tooBig.length === 1 ? 'Una foto pesa' : `${tooBig.length} fotos pesan`} más de 8 MB`, 'Redúcelas antes de subirlas.');
        if (files.length - tooBig.length > room) notify.info(`Solo caben ${MAX_IMAGES} fotos por producto`);

        let currentImages = images;
        for (const [position, file] of filesToUpload.entries())
        {
            setUploading(filesToUpload.length - position);
            const formData = new FormData();
            formData.append('file', file);
            formData.append('alt', `${productName.trim() || 'Producto'} · foto ${currentImages.length + 1}`);

            const uploadedImage = await uploadImage({body: formData});
            if (!uploadedImage) continue;
            currentImages = [...currentImages, uploadedImage];
            onChange(currentImages);
        }
        setUploading(0);
    };

    const handleRemove = async (image: ProductImage) =>
    {
        const result = await deleteImage({}, `admin/product/${productId}/image/${image.id}`);
        if (!result) return;
        onChange(images.filter(candidate => candidate.id !== image.id));
    };

    const handleDrop = (dropEvent: DragEvent<HTMLLIElement>, targetIndex: number) =>
    {
        dropEvent.preventDefault();
        const fromIndex = images.findIndex(image => image.id === draggedId);
        setDraggedId(null);
        if (fromIndex < 0 || fromIndex === targetIndex) return;
        void persistOrder(moveItem(images, fromIndex, targetIndex));
    };

    return (
        <div className={styles.manager}>
            <ul className={styles.grid}>
                {images.map((image, position) => (
                    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- arrastrar es un atajo de mouse; con teclado se ordena con las flechas de cada foto
                    <li
                        key={image.id}
                        className={styles.item}
                        data-cover={position === 0}
                        data-dragging={draggedId === image.id}
                        draggable
                        onDragStart={() => setDraggedId(image.id)}
                        onDragEnd={() => setDraggedId(null)}
                        onDragOver={dragEvent => dragEvent.preventDefault()}
                        onDrop={dropEvent => handleDrop(dropEvent, position)}
                    >
                        <Image src={image.url} alt={image.alt} fill sizes="96px" className={styles.photo}/>
                        {position === 0 && <span className={styles.cover}>Portada</span>}
                        <span className={styles.actions}>
                            <button type="button" onClick={() => persistOrder(moveItem(images, position, position - 1))} disabled={position === 0} aria-label={`Mover la foto ${position + 1} a la izquierda`}>
                                <ChevronLeft aria-hidden="true"/>
                            </button>
                            <button type="button" onClick={() => handleRemove(image)} aria-label={`Quitar la foto ${position + 1}`}>
                                <Trash2 aria-hidden="true"/>
                            </button>
                            <button type="button" onClick={() => persistOrder(moveItem(images, position, position + 1))} disabled={position === images.length - 1} aria-label={`Mover la foto ${position + 1} a la derecha`}>
                                <ChevronRight aria-hidden="true"/>
                            </button>
                        </span>
                    </li>
                ))}

                {images.length < MAX_IMAGES && (
                    <li>
                        <button type="button" className={styles.upload} onClick={() => fileInputRef.current?.click()} disabled={uploadingCount > 0}>
                            <Plus aria-hidden="true"/>
                            {uploadingCount > 0 ? `Subiendo ${uploadingCount}…` : 'Subir'}
                        </button>
                    </li>
                )}
            </ul>

            <input ref={fileInputRef} type="file" accept={ACCEPTED_TYPES} multiple hidden onChange={handleFiles}/>
            {error && <p className={styles.error} role="alert">{error}</p>}
        </div>
    );
};

export default ImageManager;
