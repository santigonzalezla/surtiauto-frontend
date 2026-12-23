'use client';

import {useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {moveItem} from '@/lib/admin-sections.util';

// Lista ordenable del panel (Secciones, Categorías): se arrastra con la agarradera (mouse o dedo) o se
// mueve con las flechas del teclado sobre ella. Mientras se arrastra, el orden es un borrador local;
// al soltar se llama onReorder una sola vez. Lo que se anuncia queda en `announcement` (aria-live).
export function useSortableList<Item extends {id: string}>(items: Item[], onReorder: (reorderedItems: Item[]) => void, describeItem: (item: Item) => string)
{
    const [draftOrder,   setDraftOrder]   = useState<Item[] | null>(null);
    const [draggingId,   setDraggingId]   = useState<string | null>(null);
    const [announcement, setAnnouncement] = useState('');
    const rowRefs = useRef(new Map<string, HTMLElement>());

    const visibleItems = draftOrder ?? items;

    const announcePosition = (item: Item, position: number) =>
        setAnnouncement(`${describeItem(item)}: posición ${position + 1} de ${items.length}`);

    // Índice al que va la fila arrastrada: cuántas de las otras filas tienen su centro por encima del puntero
    const findTargetIndex = (pointerY: number): number =>
        visibleItems
            .filter(item => item.id !== draggingId)
            .filter(item =>
            {
                const rowRect = rowRefs.current.get(item.id)?.getBoundingClientRect();
                return rowRect ? rowRect.top + rowRect.height / 2 < pointerY : false;
            })
            .length;

    const finishDrag = () =>
    {
        if (!draggingId || !draftOrder) return;
        const hasChanged = draftOrder.some((item, position) => item.id !== items[position]?.id);
        const movedIndex = draftOrder.findIndex(item => item.id === draggingId);

        if (hasChanged)
        {
            onReorder(draftOrder);
            announcePosition(draftOrder[movedIndex], movedIndex);
        }
        setDraggingId(null);
        setDraftOrder(null);
    };

    // Ref de cada fila: se usa para medir dónde cae el puntero
    const registerRow = (itemId: string) => (rowElement: HTMLElement | null) =>
    {
        if (rowElement) rowRefs.current.set(itemId, rowElement);
        else rowRefs.current.delete(itemId);
    };

    // Props de la agarradera (un <button>)
    const getHandleProps = (item: Item) => ({
        onPointerDown: (event: PointerEvent<HTMLButtonElement>) =>
        {
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            setDraggingId(item.id);
            setDraftOrder(items);
        },
        onPointerMove: (event: PointerEvent<HTMLButtonElement>) =>
        {
            if (!draggingId || !draftOrder) return;
            const fromIndex = draftOrder.findIndex(candidate => candidate.id === draggingId);
            const toIndex   = findTargetIndex(event.clientY);
            if (toIndex !== fromIndex) setDraftOrder(moveItem(draftOrder, fromIndex, toIndex));
        },
        onPointerUp:     finishDrag,
        onPointerCancel: finishDrag,
        onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) =>
        {
            const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
            if (!step) return;
            event.preventDefault();

            const fromIndex = items.findIndex(candidate => candidate.id === item.id);
            const reordered = moveItem(items, fromIndex, fromIndex + step);
            if (reordered === items) return;

            onReorder(reordered);
            announcePosition(item, fromIndex + step);
        },
    });

    return {visibleItems, draggingId, announcement, registerRow, getHandleProps};
}
