'use client';

import {useEffect, useState, type FormEvent} from 'react';
import {Trash2} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import TextField from '@/app/components/ui/textfield/TextField';
import Toggle from '@/app/components/ui/toggle/Toggle';
import CategoryAttributes from './CategoryAttributes';
import CategoryImagePicker from './CategoryImagePicker';
import {toFieldErrors} from '@/app/interfaces/api-error';
import {useFetch} from '@/hooks/useFetch';
import type {ConfirmOptions} from '@/hooks/useConfirm';
import {notify, notifyApiError} from '@/lib/notify';
import {SITE_URL} from '@/lib/constants';
import {buildCategoryForm, buildCategoryPayload, validateCategoryForm, type CategoryForm, type FormErrors} from '@/lib/admin-categories.util';
import type {Category} from '@/app/interfaces/interfaces';
import styles from './categoryeditor.module.css';

const FORM_ID = 'category-form';

interface CategoryEditorProps
{
    category:  Category | null;   // null = nueva
    isAdmin:   boolean;
    confirm:   (options: ConfirmOptions) => Promise<boolean>;
    onSaved:   (category: Category, isNew: boolean) => void;
    onDeleted: (categoryId: string) => void;
    onClose:   () => void;
}

// Panel "Editar · Llantas" del Figma. Los atributos van fuera del <form> de la categoría (no se anidan
// formularios); el botón "Guardar" del final apunta al formulario con form=.
const CategoryEditor = ({category, isAdmin, confirm, onSaved, onDeleted, onClose}: CategoryEditorProps) =>
{
    const isNew = category === null;
    const [form,   setForm]   = useState<CategoryForm>(() => buildCategoryForm(category));
    const [errors, setErrors] = useState<FormErrors>({});

    const {execute: saveCategory, isLoading: isSaving, error: saveError} = useFetch<Category>('category', {method: isNew ? 'POST' : 'PATCH', immediate: false});
    const {execute: deleteCategory, error: deleteError} = useFetch<{message: string}>('category', {method: 'DELETE', immediate: false});

    useEffect(() => { if (saveError && saveError.code !== 'VAL_001') notifyApiError(saveError); }, [saveError]);
    useEffect(() => { if (deleteError) notifyApiError(deleteError); }, [deleteError]);

    const serverErrors = saveError?.code === 'VAL_001' ? toFieldErrors(saveError) : {};
    const fieldError   = (field: string) => errors[field] ?? serverErrors[field];
    const storePath    = category ? `/categoria/${category.slug}` : null;

    const updateForm = <Key extends keyof CategoryForm>(key: Key, value: CategoryForm[Key]) =>
        setForm(currentForm => ({...currentForm, [key]: value}));

    const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) =>
    {
        submitEvent.preventDefault();
        const formErrors = validateCategoryForm(form);
        setErrors(formErrors);
        if (Object.keys(formErrors).length > 0) return;

        const savedCategory = await saveCategory({body: buildCategoryPayload(form)}, isNew ? 'category' : `category/${category.id}`);
        if (!savedCategory) return;
        onSaved({...savedCategory, productCount: category?.productCount ?? 0}, isNew);
        notify.success(isNew ? `Categoría “${savedCategory.name}” creada` : 'Cambios guardados', isNew ? 'Ahora agrégale atributos y productos.' : 'La tienda se actualiza en unos segundos.');
    };

    const handleDelete = async () =>
    {
        if (!category) return;
        const isConfirmed = await confirm({
            title:        `¿Eliminar la categoría “${category.name}”?`,
            message:      category.productCount > 0
                ? `Tiene ${category.productCount} productos: muévelos a otra categoría o envíalos a la papelera antes de eliminarla.`
                : 'Deja de verse en la tienda y en los menús. Sus atributos se pierden.',
            confirmLabel: 'Eliminar categoría',
            cancelLabel:  'Volver',
            isDanger:     true,
        });
        if (!isConfirmed) return;
        if (!await deleteCategory({}, `category/${category.id}`)) return;
        notify.success('Categoría eliminada');
        onDeleted(category.id);
    };

    return (
        <section className={styles.panel} aria-labelledby="category-editor-title">
            <div className={styles.head}>
                <h2 id="category-editor-title" className={styles.title}>{isNew ? 'Nueva categoría' : `Editar · ${category.name}`}</h2>
                <button type="button" className={styles.close} onClick={onClose}>Cerrar</button>
            </div>

            <form id={FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
                <TextField label="Nombre" value={form.name} onChange={event => updateForm('name', event.target.value)} maxLength={80} error={fieldError('name')}/>
                <TextField
                    label="Descripción corta"
                    value={form.description}
                    onChange={event => updateForm('description', event.target.value)}
                    maxLength={160}
                    error={fieldError('description')}
                    hint={`La muestra Google bajo el título · ${form.description.trim().length}/160`}
                />

                <div className={styles.field}>
                    <span className={styles.label}>URL</span>
                    <span className={styles.url}>{storePath ?? 'Se crea con el nombre al guardar'}</span>
                    <span className={styles.hint}>
                        {storePath ? `Se usa para SEO: ${SITE_URL.replace(/^https?:\/\//, '')}${storePath} · no cambia al renombrar` : 'Elige bien el nombre: la URL no cambia después.'}
                    </span>
                </div>

                <TextField
                    label="Texto de introducción"
                    isMultiline
                    rows={4}
                    value={form.introText}
                    onChange={event => updateForm('introText', event.target.value)}
                    maxLength={1200}
                    error={fieldError('introText')}
                    hint="Opcional · 80 a 150 palabras arriba de los productos. Ayuda a posicionar la categoría."
                />

                <div className={styles.field}>
                    <span className={styles.label}>Imagen</span>
                    <CategoryImagePicker categorySlug={category?.slug ?? null} imageUrl={form.imageUrl} onChange={imageUrl => updateForm('imageUrl', imageUrl)}/>
                    {fieldError('imageUrl') && <span className={styles.error}>{fieldError('imageUrl')}</span>}
                </div>

                <Toggle
                    label="Visible en la tienda"
                    description={form.isActive ? 'Aparece en el menú y en la home' : 'Oculta: su página y sus productos no se listan'}
                    isOn={form.isActive}
                    onChange={isOn => updateForm('isActive', isOn)}
                />
            </form>

            <div className={styles.field}>
                <span className={styles.label}>Atributos</span>
                {category
                    ? <CategoryAttributes key={category.id} categoryId={category.id} isAdmin={isAdmin} confirm={confirm}/>
                    : <span className={styles.hint}>Crea la categoría para agregarle atributos (ancho, rin, voltaje…).</span>}
            </div>

            <Button type="submit" form={FORM_ID} variant="dark" isFullWidth isDisabled={isSaving}>
                {isSaving ? 'Guardando…' : isNew ? 'Crear categoría' : 'Guardar'}
            </Button>

            {category && isAdmin && (
                <button type="button" className={styles.delete} onClick={handleDelete}><Trash2 aria-hidden="true"/> Eliminar categoría</button>
            )}
        </section>
    );
};

export default CategoryEditor;
