'use client';

import {useEffect, type RefObject} from 'react';
import {prefersReducedMotion} from '@/lib/motion.util';

// Escribe en el elemento la variable CSS --scroll-progress (0 → 1) según cuánto ha subido por la
// pantalla: 0 cuando asoma por abajo, 1 cuando su borde superior llega a `settleAt` del alto visible.
// Solo escucha el scroll mientras el elemento está en pantalla. Con "reducir movimiento" queda en 1.
export const useScrollProgress = (elementRef: RefObject<HTMLElement | null>, settleAt = 0.25) =>
{
    useEffect(() =>
    {
        const element = elementRef.current;
        if (!element) return;
        if (prefersReducedMotion()) return element.style.setProperty('--scroll-progress', '1');

        let animationFrame = 0;

        const updateProgress = () =>
        {
            const viewportHeight = window.innerHeight;
            const elementTop     = element.getBoundingClientRect().top;
            const travel         = viewportHeight * (1 - settleAt);
            const progress       = Math.min(Math.max((viewportHeight - elementTop) / travel, 0), 1);
            element.style.setProperty('--scroll-progress', progress.toFixed(3));
        };

        const handleScroll = () =>
        {
            cancelAnimationFrame(animationFrame);
            animationFrame = requestAnimationFrame(updateProgress);
        };

        const visibilityObserver = new IntersectionObserver(([entry]) =>
        {
            if (entry?.isIntersecting) window.addEventListener('scroll', handleScroll, {passive: true});
            else window.removeEventListener('scroll', handleScroll);
            updateProgress();
        });

        visibilityObserver.observe(element);
        updateProgress();

        return () =>
        {
            cancelAnimationFrame(animationFrame);
            visibilityObserver.disconnect();
            window.removeEventListener('scroll', handleScroll);
        };
    }, [elementRef, settleAt]);
};
