'use client';

import {ChevronRight, GripVertical} from 'lucide-react';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import StatusPill from '@/app/components/admin/statuspill/StatusPill';
import {useSortableList} from '@/hooks/useSortableList';
import {categoryStatusPill, describeProductCount} from '@/lib/admin-categories.util';
import type {Category} from '@/app/interfaces/interfaces';
import styles from './categorylist.module.css';

interface CategoryListProps
{
    categories:  Category[];
    selectedId:  string | null;
    onSelect:    (category: Category) => void;
    onReorder:   (reorderedCategories: Category[]) => void;
}

// Lista ordenable de Categorías (Figma 22:638): el orden es el de los menús y la home de la tienda.
// Toda la fila abre el editor de la derecha; la agarradera la mueve.
const CategoryList = ({categories, selectedId, onSelect, onReorder}: CategoryListProps) =>
{
    const {visibleItems, draggingId, announcement, registerRow, getHandleProps} = useSortableList(categories, onReorder, category => category.name);

    return (
        <>
            <ol className={styles.list} aria-label="Orden de las categorías en la tienda">
                {visibleItems.map(category => (
                    <li
                        key={category.id}
                        ref={registerRow(category.id)}
                        className={styles.row}
                        data-selected={category.id === selectedId}
                        data-dragging={category.id === draggingId}
                        data-hidden={!category.isActive}
                    >
                        <button type="button" className={styles.grip} aria-label={`Mover ${category.name}. Usa las flechas arriba y abajo`} {...getHandleProps(category)}>
                            <GripVertical aria-hidden="true"/>
                        </button>
                        <span className={styles.thumb}><ProductImage src={category.imageUrl} alt="" sizes="52px"/></span>
                        <span className={styles.text}>
                            <button type="button" className={styles.name} onClick={() => onSelect(category)} aria-current={category.id === selectedId ? 'true' : undefined}>
                                {category.name}
                            </button>
                            <span className={styles.count}>{describeProductCount(category.productCount)}</span>
                        </span>
                        <StatusPill {...categoryStatusPill(category)}/>
                        <ChevronRight className={styles.chevron} aria-hidden="true"/>
                    </li>
                ))}
            </ol>
            <p className="visually-hidden" aria-live="polite">{announcement}</p>
        </>
    );
};

export default CategoryList;
