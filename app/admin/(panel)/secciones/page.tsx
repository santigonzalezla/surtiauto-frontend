'use client';

import {useEffect, useState} from 'react';
import {Plus} from 'lucide-react';
import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import HomeOutline from '@/app/components/admin/sections/HomeOutline';
import SectionList from '@/app/components/admin/sections/SectionList';
import Button from '@/app/components/ui/button/Button';
import {useFetch} from '@/hooks/useFetch';
import {notify, notifyApiError} from '@/lib/notify';
import {getSectionStatus} from '@/lib/admin-sections.util';
import type {Section} from '@/app/interfaces/interfaces';
import styles from './sections.module.css';

// "10 visibles · 2 programadas · 1 oculta"
const summarizeStatuses = (sections: Section[]): string =>
{
    const statuses  = sections.map(section => getSectionStatus(section));
    const visible   = statuses.filter(status => status === 'visible' || status === 'fixed').length;
    const scheduled = statuses.filter(status => status === 'scheduled').length;
    const hidden    = statuses.filter(status => status === 'hidden' || status === 'expired').length;
    return [
        `${visible} ${visible === 1 ? 'visible' : 'visibles'}`,
        scheduled ? `${scheduled} ${scheduled === 1 ? 'programada' : 'programadas'}` : null,
        hidden ? `${hidden} ${hidden === 1 ? 'oculta' : 'ocultas'}` : null,
    ].filter(Boolean).join(' · ');
};

export default function SectionsPage()
{
    const {data: loadedSections, isLoading, error: loadError} = useFetch<Section[]>('admin/section');
    const {execute: saveOrder}   = useFetch<Section[]>('admin/section/order', {method: 'PATCH', immediate: false});
    const {execute: saveSection} = useFetch<Section>('admin/section', {method: 'PATCH', immediate: false});

    // Copia local de los cambios: se ven al instante y se revierten si la API falla
    const [editedSections, setSections] = useState<Section[] | null>(null);
    const sections = editedSections ?? loadedSections ?? [];

    const handleReorder = async (reorderedSections: Section[]) =>
    {
        const previousSections = sections;
        setSections(reorderedSections);

        const savedSections = await saveOrder({body: {sectionIds: reorderedSections.map(section => section.id)}});
        if (savedSections) return setSections(savedSections);
        setSections(previousSections);
        notify.error('No pudimos guardar el orden', 'Recargamos la lista como estaba. Intenta de nuevo.');
    };

    const handleToggleVisible = async (section: Section, isVisible: boolean) =>
    {
        setSections(sections.map(candidate => (candidate.id === section.id ? {...candidate, isActive: isVisible} : candidate)));

        const savedSection = await saveSection({body: {isActive: isVisible}}, `admin/section/${section.id}`);
        if (savedSection) return notify.success(isVisible ? `“${section.title}” ya se ve en la home` : `“${section.title}” quedó oculta`);
        setSections(currentSections => (currentSections ?? sections).map(candidate => (candidate.id === section.id ? section : candidate)));
        notify.error('No pudimos cambiar la visibilidad', 'Intenta de nuevo en unos segundos.');
    };

    useEffect(() => { if (loadError) notifyApiError(loadError); }, [loadError]);

    return (
        <div className={styles.page}>
            <PageHeader
                title="Secciones"
                subtitle={`${sections.length + 1} bloques en la home · arrastra para cambiar el orden en la tienda`}
                actions={(
                    <>
                        <Button href="/" variant="secondary" isExternal>Ver home</Button>
                        <Button href="/admin/secciones/nueva" icon={<Plus/>}>Nueva sección</Button>
                    </>
                )}
            />

            <p className={styles.counts} aria-live="polite">{sections.length > 0 && summarizeStatuses(sections)}</p>

            {isLoading && !sections.length
                ? <p className={styles.state}>Cargando secciones…</p>
                : loadError && !sections.length
                    ? <p className={styles.state}>No pudimos cargar las secciones. Recarga la página en unos segundos.</p>
                    : (
                        <div className={styles.content}>
                            <SectionList sections={sections} onReorder={handleReorder} onToggleVisible={handleToggleVisible}/>
                            <HomeOutline sections={sections}/>
                        </div>
                    )}
        </div>
    );
}
