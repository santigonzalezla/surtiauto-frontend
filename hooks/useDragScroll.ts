'use client';

import {useEffect, type RefObject} from 'react';
import {prefersReducedMotion} from '@/lib/motion.util';

const DRAG_THRESHOLD_PX = 6;      // menos que esto es un clic, no un arrastre
const FRICTION          = 0.94;   // cuánto conserva la velocidad en cada cuadro de la inercia
const MIN_VELOCITY      = 0.4;

// Arrastrar con el mouse un contenedor con scroll horizontal, con inercia al soltar.
// En táctil no hace nada: el deslizamiento nativo del navegador ya tiene su inercia.
export const useDragScroll = (containerRef: RefObject<HTMLElement | null>) =>
{
    useEffect(() =>
    {
        const container = containerRef.current;
        if (!container) return;

        let pointerStartX   = 0;
        let scrollStart     = 0;
        let lastPointerX    = 0;
        let lastMoveTime    = 0;
        let velocity        = 0;
        let isPointerDown   = false;
        let hasDragged      = false;
        let inertiaFrame    = 0;

        const stopInertia = () => cancelAnimationFrame(inertiaFrame);

        const releaseSnap = () =>
        {
            container.style.scrollSnapType = '';
            container.removeAttribute('data-dragging');
        };

        const runInertia = () =>
        {
            velocity *= FRICTION;
            container.scrollLeft -= velocity;
            if (Math.abs(velocity) > MIN_VELOCITY) inertiaFrame = requestAnimationFrame(runInertia);
            else releaseSnap();
        };

        const handlePointerDown = (pointerEvent: PointerEvent) =>
        {
            if (pointerEvent.pointerType !== 'mouse' || pointerEvent.button !== 0) return;
            stopInertia();
            isPointerDown = true;
            hasDragged    = false;
            pointerStartX = lastPointerX = pointerEvent.clientX;
            scrollStart   = container.scrollLeft;
            lastMoveTime  = performance.now();
            velocity      = 0;
        };

        const handlePointerMove = (pointerEvent: PointerEvent) =>
        {
            if (!isPointerDown) return;
            const distance = pointerEvent.clientX - pointerStartX;

            if (!hasDragged && Math.abs(distance) < DRAG_THRESHOLD_PX) return;
            if (!hasDragged)
            {
                hasDragged = true;
                container.style.scrollSnapType = 'none';
                container.setAttribute('data-dragging', 'true');
                container.setPointerCapture(pointerEvent.pointerId);
            }

            const now        = performance.now();
            const elapsed    = Math.max(now - lastMoveTime, 1);
            velocity         = ((pointerEvent.clientX - lastPointerX) / elapsed) * 16;   // px por cuadro de 60 fps
            lastPointerX     = pointerEvent.clientX;
            lastMoveTime     = now;
            container.scrollLeft = scrollStart - distance;
        };

        const handlePointerUp = () =>
        {
            if (!isPointerDown) return;
            isPointerDown = false;
            if (!hasDragged) return;

            if (prefersReducedMotion() || Math.abs(velocity) <= MIN_VELOCITY) releaseSnap();
            else inertiaFrame = requestAnimationFrame(runInertia);
        };

        // Si hubo arrastre, el clic que llega al soltar no abre el producto
        const handleClickCapture = (clickEvent: MouseEvent) =>
        {
            if (!hasDragged) return;
            clickEvent.preventDefault();
            clickEvent.stopPropagation();
            hasDragged = false;
        };

        const preventNativeDrag = (dragEvent: DragEvent) => dragEvent.preventDefault();

        container.addEventListener('pointerdown', handlePointerDown);
        container.addEventListener('pointermove', handlePointerMove);
        container.addEventListener('pointerup', handlePointerUp);
        container.addEventListener('pointercancel', handlePointerUp);
        container.addEventListener('click', handleClickCapture, true);
        container.addEventListener('dragstart', preventNativeDrag);
        container.addEventListener('wheel', stopInertia, {passive: true});

        return () =>
        {
            stopInertia();
            container.removeEventListener('pointerdown', handlePointerDown);
            container.removeEventListener('pointermove', handlePointerMove);
            container.removeEventListener('pointerup', handlePointerUp);
            container.removeEventListener('pointercancel', handlePointerUp);
            container.removeEventListener('click', handleClickCapture, true);
            container.removeEventListener('dragstart', preventNativeDrag);
            container.removeEventListener('wheel', stopInertia);
        };
    }, [containerRef]);
};
