'use client';

import {GripVertical, Search} from 'lucide-react';
import Toggle from '@/app/components/ui/toggle/Toggle';
import {SectionType} from '@/app/interfaces/enums';
import type {Section} from '@/app/interfaces/interfaces';
import {describeSection, formatScheduleRange, getSectionStatus, isBuiltinSection, SECTION_STATUS_LABELS} from '@/lib/admin-sections.util';
import {useSortableList} from '@/hooks/useSortableList';
import SectionRow from './SectionRow';
import SectionTypeIcon from './SectionTypeIcon';
import styles from './sectionlist.module.css';

interface SectionListProps
{
    sections:        Section[];
    onReorder:       (reorderedSections: Section[]) => void;
    onToggleVisible: (section: Section, isVisible: boolean) => void;
}

// Lista ordenable de Secciones: se arrastra con la agarradera (mouse o dedo) o se mueve con las
// flechas del teclado sobre ella. El orden se guarda al soltar.
const SectionList = ({sections, onReorder, onToggleVisible}: SectionListProps) =>
{
    const {visibleItems: visibleOrder, draggingId, announcement, registerRow, getHandleProps} = useSortableList(sections, onReorder, section => section.title);

    return (
        <>
            <ol className={styles.list} aria-label="Orden de las secciones en la home">
                <SectionRow
                    icon={<Search aria-hidden="true"/>}
                    title="Hero · buscador"
                    summary="Bloque fijo de la página · no se mueve"
                    pill="Fija"
                    isFixed
                />

                {visibleOrder.map(section =>
                {
                    const status    = getSectionStatus(section);
                    const isCatalog = section.type === SectionType.CATALOG;
                    const schedule  = formatScheduleRange(section.startsAt, section.endsAt);
                    const pill      = status === 'hidden' || status === 'expired' || status === 'fixed' ? SECTION_STATUS_LABELS[status] : schedule ?? undefined;

                    return (
                        <SectionRow
                            key={section.id}
                            rowRef={registerRow(section.id)}
                            icon={<SectionTypeIcon type={section.type}/>}
                            title={section.title}
                            summary={describeSection(section)}
                            pill={pill}
                            href={isBuiltinSection(section) ? undefined : `/admin/secciones/${section.id}`}
                            isFixed={isCatalog}
                            isDimmed={status === 'hidden' || status === 'expired'}
                            isDragging={draggingId === section.id}
                            handle={(
                                <button
                                    type="button"
                                    className={styles.grip}
                                    aria-label={`Mover ${section.title}. Usa las flechas arriba y abajo`}
                                    {...getHandleProps(section)}
                                >
                                    <GripVertical aria-hidden="true"/>
                                </button>
                            )}
                            control={isCatalog ? undefined : (
                                <Toggle
                                    isOn={section.isActive}
                                    onChange={isOn => onToggleVisible(section, isOn)}
                                    label={`Mostrar ${section.title} en la home`}
                                    isLabelHidden
                                />
                            )}
                        />
                    );
                })}
            </ol>
            <p className="visually-hidden" aria-live="polite">{announcement}</p>
        </>
    );
};

export default SectionList;
