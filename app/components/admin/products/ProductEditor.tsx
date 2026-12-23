'use client';

import {useFetch} from '@/hooks/useFetch';
import ProductEditorForm from './ProductEditorForm';
import type {Category, ProductDetail} from '@/app/interfaces/interfaces';
import styles from './producteditor.module.css';

// Carga el producto (si se edita) y las categorías; el formulario arranca cuando todo llegó
const ProductEditor = ({productId}: {productId: string | null}) =>
{
    const {data: product, error: productError} = useFetch<ProductDetail>(`admin/product/${productId ?? ''}`, {immediate: Boolean(productId)});
    const {data: categories, error: categoriesError} = useFetch<Category[]>('category/admin');

    if (productError?.code === 'PROD_001') return <p className={styles.state}>No encontramos este producto. Puede que lo hayan borrado.</p>;
    if (productError || categoriesError)   return <p className={styles.state}>No pudimos cargar el producto. Recarga la página en unos segundos.</p>;
    if (!categories || (productId && !product)) return <p className={styles.state}>Cargando producto…</p>;
    if (categories.length === 0)           return <p className={styles.state}>Primero crea una categoría en Categorías.</p>;

    return <ProductEditorForm key={product?.id ?? 'nuevo'} product={product} categories={categories}/>;
};

export default ProductEditor;
