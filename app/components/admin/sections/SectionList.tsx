'use client';

import {useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {GripVertical, Search} from 'lucide-react';
import Toggle from '@/app/components/ui/toggle/Toggle';
import {SectionType} from '@/app/interfaces/enums';
import type {Section} from '@/app/interfaces/interfaces';
import {describeSection, formatScheduleRange, getSectionStatus, isBuiltinSection, moveItem, SECTION_STATUS_LABELS} from '@/lib/admin-sections.util';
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
    const [draftOrder,   setDraftOrder]   = useState<Section[] | null>(null);
    const [draggingId,   setDraggingId]   = useState<string | null>(null);
    const [announcement, setAnnouncement] = useState('');
    const rowRefs = useRef(new Map<string, HTMLLIElement>());

    const visibleOrder = draftOrder ?? sections;

    const announcePosition = (section: Section, position: number) =>
        setAnnouncement(`${section.title}: posición ${position + 1} de ${sections.length}`);

    // Índice al que va la fila arrastrada: cuántas de las otras filas tienen su centro por encima del puntero
    const findTargetIndex = (pointerY: number): number =>
        visibleOrder
            .filter(section => section.id !== draggingId)
            .filter(section =>
            {
                const rowRect = rowRefs.current.get(section.id)?.getBoundingClientRect();
                return rowRect ? rowRect.top + rowRect.height / 2 < pointerY : false;
            })
            .length;

    const handlePointerDown = (event: PointerEvent<HTMLButtonElement>, section: Section) =>
    {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDraggingId(section.id);
        setDraftOrder(sections);
    };

    const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) =>
    {
        if (!draggingId || !draftOrder) return;
        const fromIndex = draftOrder.findIndex(section => section.id === draggingId);
        const toIndex   = findTargetIndex(event.clientY);
        if (toIndex !== fromIndex) setDraftOrder(moveItem(draftOrder, fromIndex, toIndex));
    };

    const finishDrag = () =>
    {
        if (!draggingId || !draftOrder) return;
        const hasChanged = draftOrder.some((section, position) => section.id !== sections[position]?.id);
        const movedIndex = draftOrder.findIndex(section => section.id === draggingId);

        if (hasChanged)
        {
            onReorder(draftOrder);
            announcePosition(draftOrder[movedIndex], movedIndex);
        }
        setDraggingId(null);
        setDraftOrder(null);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, section: Section) =>
    {
        const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
        if (!step) return;
        event.preventDefault();

        const fromIndex = sections.findIndex(candidate => candidate.id === section.id);
        const reordered = moveItem(sections, fromIndex, fromIndex + step);
        if (reordered === sections) return;

        onReorder(reordered);
        announcePosition(section, fromIndex + step);
    };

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
                            rowRef={rowElement => { if (rowElement) rowRefs.current.set(section.id, rowElement); else rowRefs.current.delete(section.id); }}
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
                                    onPointerDown={event => handlePointerDown(event, section)}
                                    onPointerMove={handlePointerMove}
                                    onPointerUp={finishDrag}
                                    onPointerCancel={finishDrag}
                                    onKeyDown={event => handleKeyDown(event, section)}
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
