'use client';

import {useEffect, useState} from 'react';
import {ArrowDown, ArrowUp, Plus, Search, X} from 'lucide-react';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import TextField from '@/app/components/ui/textfield/TextField';
import {useDebounce} from '@/hooks/useDebounce';
import {useFetch} from '@/hooks/useFetch';
import {formatCOP} from '@/lib/format';
import {moveItem} from '@/lib/admin-sections.util';
import {MAX_SECTION_PRODUCTS} from '@/lib/admin-section-form.util';
import type {AdminProductCard, Paginated, ProductCard} from '@/app/interfaces/interfaces';
import styles from './productpicker.module.css';

const SEARCH_RESULTS = 8;

interface ProductPickerProps
{
    products: ProductCard[];
    onChange: (products: ProductCard[]) => void;
    error?:   string;
}

// Productos elegidos a mano: se buscan por nombre, SKU o referencia (solo publicados) y se ordenan
// con las flechas; el orden de la lista es el de la tienda
const ProductPicker = ({products, onChange, error}: ProductPickerProps) =>
{
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedTerm = useDebounce(searchTerm.trim(), 300);
    const {data: searchPage, isLoading, execute: searchProducts, reset} = useFetch<Paginated<AdminProductCard>>('admin/product', {immediate: false});

    useEffect(() =>
    {
        if (debouncedTerm.length < 2)
        {
            reset();
            return;
        }
        const query = new URLSearchParams({search: debouncedTerm, status: 'PUBLISHED', limit: String(SEARCH_RESULTS)});
        void searchProducts({}, `admin/product?${query.toString()}`);
    }, [debouncedTerm, searchProducts, reset]);

    const selectedIds = new Set(products.map(product => product.id));
    const isFull      = products.length >= MAX_SECTION_PRODUCTS;
    const results     = debouncedTerm.length >= 2 ? searchPage?.data ?? [] : [];

    const addProduct    = (product: ProductCard) => onChange([...products, product]);
    const removeProduct = (productId: string) => onChange(products.filter(product => product.id !== productId));
    const moveProduct   = (fromIndex: number, toIndex: number) => onChange(moveItem(products, fromIndex, toIndex));

    return (
        <div className={styles.picker}>
            <TextField
                label="Agregar productos"
                type="search"
                icon={<Search/>}
                value={searchTerm}
                onChange={event => setSearchTerm(event.target.value)}
                placeholder="Nombre, SKU o referencia"
                hint={isFull ? `Ya tienes el máximo de ${MAX_SECTION_PRODUCTS} productos.` : 'Solo aparecen productos publicados.'}
                autoComplete="off"
            />

            {debouncedTerm.length >= 2 && (
                <ul className={styles.results} aria-label="Resultados de la búsqueda" aria-busy={isLoading}>
                    {!isLoading && results.length === 0 && <li className={styles.empty}>No hay productos publicados con “{debouncedTerm}”.</li>}
                    {results.map(product =>
                    {
                        const isSelected = selectedIds.has(product.id);
                        return (
                            <li key={product.id} className={styles.item}>
                                <span className={styles.thumb}><ProductImage src={product.mainImage?.url} alt="" sizes="40px"/></span>
                                <span className={styles.text}>
                                    <span className={styles.name}>{product.name}</span>
                                    <span className={styles.meta}>{product.sku} · {formatCOP(product.basePrice)} · {product.stock} en stock</span>
                                </span>
                                <button
                                    type="button"
                                    className={styles.action}
                                    onClick={() => addProduct(product)}
                                    disabled={isSelected || isFull}
                                    aria-label={isSelected ? `${product.name} ya está en la sección` : `Agregar ${product.name}`}
                                >
                                    <Plus aria-hidden="true"/>{isSelected ? 'Agregado' : 'Agregar'}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}

            <div className={styles.selected}>
                <p className={styles.selectedTitle}>En la sección · {products.length}</p>
                {products.length === 0
                    ? <p className={styles.empty} data-invalid={!!error}>{error ?? 'Todavía no hay productos. Búscalos arriba.'}</p>
                    : (
                        <ol className={styles.list}>
                            {products.map((product, position) => (
                                <li key={product.id} className={styles.item}>
                                    <span className={styles.position}>{position + 1}</span>
                                    <span className={styles.thumb}><ProductImage src={product.mainImage?.url} alt="" sizes="40px"/></span>
                                    <span className={styles.text}>
                                        <span className={styles.name}>{product.name}</span>
                                        <span className={styles.meta}>{formatCOP(product.basePrice)} · {product.stock} en stock</span>
                                    </span>
                                    <span className={styles.controls}>
                                        <button type="button" className={styles.iconButton} onClick={() => moveProduct(position, position - 1)} disabled={position === 0} aria-label={`Subir ${product.name}`}>
                                            <ArrowUp aria-hidden="true"/>
                                        </button>
                                        <button type="button" className={styles.iconButton} onClick={() => moveProduct(position, position + 1)} disabled={position === products.length - 1} aria-label={`Bajar ${product.name}`}>
                                            <ArrowDown aria-hidden="true"/>
                                        </button>
                                        <button type="button" className={styles.iconButton} onClick={() => removeProduct(product.id)} aria-label={`Quitar ${product.name}`}>
                                            <X aria-hidden="true"/>
                                        </button>
                                    </span>
                                </li>
                            ))}
                        </ol>
                    )}
            </div>
        </div>
    );
};

export default ProductPicker;
