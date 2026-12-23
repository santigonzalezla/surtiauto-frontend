'use client';

import {useEffect, useRef, useState} from 'react';
import {Plus} from 'lucide-react';
import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import Button from '@/app/components/ui/button/Button';
import ConfirmModal from '@/app/components/ui/confirmmodal/ConfirmModal';
import CategoryEditor from './CategoryEditor';
import CategoryList from './CategoryList';
import {UserRole} from '@/app/interfaces/enums';
import {useAuth} from '@/context/AuthContext';
import {useConfirm} from '@/hooks/useConfirm';
import {useFetch} from '@/hooks/useFetch';
import {notify, notifyApiError} from '@/lib/notify';
import {describeCategories} from '@/lib/admin-categories.util';
import type {Category} from '@/app/interfaces/interfaces';
import styles from './categoriesmanager.module.css';

const NEW_CATEGORY = 'new';   // id del editor cuando se crea una categoría

// Admin · Categorías (Figma 22:638): lista ordenable a la izquierda y editor de la elegida a la derecha
const CategoriesManager = () =>
{
    const {user} = useAuth();
    const {data: loadedCategories, isLoading, error: loadError} = useFetch<Category[]>('category/admin');
    const {execute: saveOrder} = useFetch<Category[]>('category/order', {method: 'PATCH', immediate: false});
    const {confirm, confirmState, handleConfirm, handleCancel} = useConfirm();

    // Copia local: los cambios se ven al instante y el orden se revierte si la API falla
    const [editedCategories, setCategories] = useState<Category[] | null>(null);
    // undefined = todavía no eligió: se abre la primera, como en el Figma. null = editor cerrado.
    const [chosenId,         setSelectedId] = useState<string | null | undefined>(undefined);
    const editorRef = useRef<HTMLDivElement>(null);

    const categories       = editedCategories ?? loadedCategories ?? [];
    const selectedId       = chosenId === undefined ? categories[0]?.id ?? null : chosenId;
    const selectedCategory = categories.find(category => category.id === selectedId) ?? null;
    const isEditorOpen     = selectedId === NEW_CATEGORY || selectedCategory !== null;
    const isAdmin          = user?.role === UserRole.ADMIN;

    useEffect(() => { if (loadError) notifyApiError(loadError); }, [loadError]);

    // En pantallas angostas el editor queda debajo de la lista: se lleva la vista hasta él
    const openEditor = (categoryId: string) =>
    {
        setSelectedId(categoryId);
        if (window.matchMedia('(max-width: 1100px)').matches)
            requestAnimationFrame(() => editorRef.current?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}));
    };

    const handleReorder = async (reorderedCategories: Category[]) =>
    {
        const previousCategories = categories;
        setCategories(reorderedCategories);

        const savedCategories = await saveOrder({body: {categoryIds: reorderedCategories.map(category => category.id)}});
        if (savedCategories) return setCategories(savedCategories);
        setCategories(previousCategories);
        notify.error('No pudimos guardar el orden', 'Dejamos la lista como estaba. Intenta de nuevo.');
    };

    const handleSaved = (savedCategory: Category, isNew: boolean) =>
    {
        setCategories(isNew
            ? [...categories, savedCategory]
            : categories.map(category => (category.id === savedCategory.id ? savedCategory : category)));
        if (isNew) setSelectedId(savedCategory.id);
    };

    const handleDeleted = (categoryId: string) =>
    {
        const remaining = categories.filter(category => category.id !== categoryId);
        setCategories(remaining);
        setSelectedId(remaining[0]?.id ?? null);
    };

    return (
        <div className={styles.page}>
            <PageHeader
                title="Categorías"
                subtitle={categories.length ? `${describeCategories(categories)} · arrastra para cambiar el orden en la tienda` : ' '}
                actions={<Button icon={<Plus/>} onClick={() => openEditor(NEW_CATEGORY)}>Nueva categoría</Button>}
            />

            {isLoading && !categories.length ? (
                <p className={styles.state}>Cargando categorías…</p>
            ) : loadError && !categories.length ? (
                <p className={styles.state}>No pudimos cargar las categorías. Recarga la página en unos segundos.</p>
            ) : (
                <div className={styles.content}>
                    {categories.length
                        ? <CategoryList categories={categories} selectedId={selectedId === NEW_CATEGORY ? null : selectedId} onSelect={category => openEditor(category.id)} onReorder={handleReorder}/>
                        : <p className={styles.state}>Todavía no hay categorías. Crea la primera con “Nueva categoría”.</p>}

                    <div ref={editorRef} className={styles.editor}>
                        {isEditorOpen && (
                            <CategoryEditor
                                key={selectedId}
                                category={selectedCategory}
                                isAdmin={isAdmin}
                                confirm={confirm}
                                onSaved={handleSaved}
                                onDeleted={handleDeleted}
                                onClose={() => setSelectedId(null)}
                            />
                        )}
                    </div>
                </div>
            )}

            <ConfirmModal confirmState={confirmState} onConfirm={handleConfirm} onCancel={handleCancel}/>
        </div>
    );
};

export default CategoriesManager;
