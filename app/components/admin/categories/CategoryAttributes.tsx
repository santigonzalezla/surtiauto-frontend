'use client';

import {useEffect, useState, type FormEvent} from 'react';
import {Plus} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import SelectField from '@/app/components/ui/selectfield/SelectField';
import TextField from '@/app/components/ui/textfield/TextField';
import Toggle from '@/app/components/ui/toggle/Toggle';
import {AttributeType} from '@/app/interfaces/enums';
import {toFieldErrors} from '@/app/interfaces/api-error';
import {useFetch} from '@/hooks/useFetch';
import type {ConfirmOptions} from '@/hooks/useConfirm';
import {notify, notifyApiError} from '@/lib/notify';
import {
    ATTRIBUTE_TYPE_OPTIONS, buildAttributeForm, buildAttributePayload, describeAttributeType, hasUnit, validateAttributeForm,
    type AttributeForm, type FormErrors,
} from '@/lib/admin-categories.util';
import type {CategoryAttribute} from '@/app/interfaces/interfaces';
import styles from './categoryattributes.module.css';

interface CategoryAttributesProps
{
    categoryId: string;
    isAdmin:    boolean;
    confirm:    (options: ConfirmOptions) => Promise<boolean>;
}

const NEW_ATTRIBUTE = 'new';   // id del formulario cuando se crea un atributo

// Atributos de la categoría (ancho, perfil, rin…). Los oscuros aparecen como filtro en la tienda.
// Cada atributo se guarda solo, con su propio botón: no espera al "Guardar" de la categoría.
const CategoryAttributes = ({categoryId, isAdmin, confirm}: CategoryAttributesProps) =>
{
    const {data: loadedAttributes, isLoading, error: loadError} = useFetch<CategoryAttribute[]>(`category/${categoryId}/attribute`);
    const {execute: saveAttribute, isLoading: isSaving, error: saveError} = useFetch<CategoryAttribute>('category', {method: 'POST', immediate: false});
    const {execute: deleteAttribute, error: deleteError} = useFetch<{message: string}>('category', {method: 'DELETE', immediate: false});

    const [attributes, setAttributes] = useState<CategoryAttribute[] | null>(null);
    const [editingId,  setEditingId]  = useState<string | null>(null);
    const [form,       setForm]       = useState<AttributeForm>(buildAttributeForm(null));
    const [errors,     setErrors]     = useState<FormErrors>({});

    const currentAttributes = attributes ?? loadedAttributes ?? [];
    const editingAttribute  = currentAttributes.find(attribute => attribute.id === editingId) ?? null;
    const isNew             = editingId === NEW_ATTRIBUTE;
    const serverErrors      = saveError?.code === 'VAL_001' ? toFieldErrors(saveError) : {};

    useEffect(() => { if (loadError) notifyApiError(loadError); }, [loadError]);
    useEffect(() => { if (saveError && saveError.code !== 'VAL_001') notifyApiError(saveError); }, [saveError]);
    useEffect(() => { if (deleteError) notifyApiError(deleteError); }, [deleteError]);

    const openEditor = (attribute: CategoryAttribute | null) =>
    {
        setEditingId(attribute?.id ?? NEW_ATTRIBUTE);
        setForm(buildAttributeForm(attribute));
        setErrors({});
    };

    const updateForm = <Key extends keyof AttributeForm>(key: Key, value: AttributeForm[Key]) =>
        setForm(currentForm => ({...currentForm, [key]: value}));

    const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) =>
    {
        submitEvent.preventDefault();
        const formErrors = validateAttributeForm(form);
        setErrors(formErrors);
        if (Object.keys(formErrors).length > 0) return;

        const savedAttribute = await saveAttribute(
            {method: isNew ? 'POST' : 'PATCH', body: buildAttributePayload(form, isNew)},
            isNew ? `category/${categoryId}/attribute` : `category/${categoryId}/attribute/${editingId}`,
        );
        if (!savedAttribute) return;

        setAttributes(isNew
            ? [...currentAttributes, savedAttribute]
            : currentAttributes.map(attribute => (attribute.id === savedAttribute.id ? savedAttribute : attribute)));
        setEditingId(null);
        notify.success(isNew ? `Atributo “${savedAttribute.name}” creado` : 'Atributo guardado', 'Ya aparece en el formulario de los productos de esta categoría.');
    };

    const handleDelete = async () =>
    {
        if (!editingAttribute) return;
        const isConfirmed = await confirm({
            title:        `¿Borrar el atributo “${editingAttribute.name}”?`,
            message:      'Se borra el valor que tenga en todos los productos de la categoría y deja de ser filtro en la tienda.',
            confirmLabel: 'Borrar atributo',
            cancelLabel:  'Volver',
            isDanger:     true,
        });
        if (!isConfirmed) return;
        if (!await deleteAttribute({}, `category/${categoryId}/attribute/${editingAttribute.id}`)) return;
        setAttributes(currentAttributes.filter(attribute => attribute.id !== editingAttribute.id));
        setEditingId(null);
        notify.success('Atributo borrado');
    };

    return (
        <div className={styles.block}>
            {isLoading && !loadedAttributes
                ? <p className={styles.hint}>Cargando atributos…</p>
                : (
                    <ul className={styles.chips}>
                        {currentAttributes.map(attribute => (
                            <li key={attribute.id}>
                                <button
                                    type="button"
                                    className={styles.chip}
                                    data-filterable={attribute.isFilterable}
                                    aria-pressed={attribute.id === editingId}
                                    onClick={() => (attribute.id === editingId ? setEditingId(null) : openEditor(attribute))}
                                    title={describeAttributeType(attribute)}
                                >
                                    {attribute.name}{attribute.isRequired ? ' *' : ''}
                                </button>
                            </li>
                        ))}
                        <li>
                            <button type="button" className={styles.chip} data-add="true" aria-pressed={isNew} onClick={() => (isNew ? setEditingId(null) : openEditor(null))}>
                                <Plus aria-hidden="true"/> Atributo
                            </button>
                        </li>
                    </ul>
                )}
            <p className={styles.hint}>Los oscuros son filtros en la tienda; * obligatorio para publicar. Toca uno para editarlo.</p>

            {editingId && (
                <form className={styles.editor} onSubmit={handleSubmit} noValidate aria-label={isNew ? 'Nuevo atributo' : `Editar ${editingAttribute?.name ?? 'atributo'}`}>
                    <p className={styles.editorTitle}>{isNew ? 'Nuevo atributo' : `Editar · ${editingAttribute?.name}`}</p>
                    <TextField label="Nombre" value={form.name} onChange={event => updateForm('name', event.target.value)} maxLength={60} error={errors.name ?? serverErrors.name} placeholder="Ancho"/>
                    <div className={styles.row}>
                        {isNew
                            ? <SelectField label="Tipo" value={form.type} onChange={event => updateForm('type', event.target.value as AttributeType)} options={ATTRIBUTE_TYPE_OPTIONS}/>
                            : <TextField label="Tipo" value={describeAttributeType(editingAttribute ?? {type: form.type, unit: null, options: []})} readOnly hint="No se cambia después de crearlo"/>}
                        {hasUnit(form.type) && <TextField label="Unidad" value={form.unit} onChange={event => updateForm('unit', event.target.value)} maxLength={20} placeholder="mm" hint="Opcional" error={errors.unit}/>}
                    </div>
                    {form.type === AttributeType.SELECT && (
                        <TextField label="Opciones" isMultiline rows={3} value={form.options} onChange={event => updateForm('options', event.target.value)} hint="Una por línea o separadas por coma" error={errors.options ?? serverErrors.options}/>
                    )}
                    <Toggle label="Filtro en la tienda" description="Aparece en los filtros de la categoría" isOn={form.isFilterable} onChange={isOn => updateForm('isFilterable', isOn)}/>
                    <Toggle label="Obligatorio para publicar" description="Un producto no se publica sin este dato" isOn={form.isRequired} onChange={isOn => updateForm('isRequired', isOn)}/>
                    <div className={styles.editorActions}>
                        {!isNew && isAdmin && <button type="button" className={styles.delete} onClick={handleDelete}>Borrar atributo</button>}
                        <Button type="button" variant="secondary" onClick={() => setEditingId(null)}>Cancelar</Button>
                        <Button type="submit" variant="dark" isDisabled={isSaving}>{isSaving ? 'Guardando…' : isNew ? 'Crear atributo' : 'Guardar atributo'}</Button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default CategoryAttributes;
