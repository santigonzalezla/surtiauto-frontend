'use client';

import {useFetch} from '@/hooks/useFetch';
import type {Category, Section} from '@/app/interfaces/interfaces';
import SectionEditorForm from './SectionEditorForm';
import styles from './sectioneditor.module.css';

interface SectionEditorProps
{
    sectionId?: string;   // sin id = nueva sección
}

// Carga lo que necesita el formulario (todas las secciones para la posición y las categorías para
// reglas y botones) y lo monta una sola vez con los datos listos
const SectionEditor = ({sectionId}: SectionEditorProps) =>
{
    const {data: sections,   isLoading: isLoadingSections}   = useFetch<Section[]>('admin/section');
    const {data: categories, isLoading: isLoadingCategories} = useFetch<Category[]>('category/admin');

    if (isLoadingSections || isLoadingCategories) return <p className={styles.state}>Cargando la sección…</p>;
    if (!sections) return <p className={styles.state}>No pudimos cargar las secciones. Recarga la página en unos segundos.</p>;

    const section = sectionId ? sections.find(candidate => candidate.id === sectionId) ?? null : null;
    if (sectionId && !section) return <p className={styles.state}>No encontramos esta sección. Puede que la hayan eliminado.</p>;

    return <SectionEditorForm key={section?.id ?? 'new'} section={section} allSections={sections} categories={categories ?? []}/>;
};

export default SectionEditor;
