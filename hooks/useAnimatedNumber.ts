'use client';

import {useEffect, useRef, useState} from 'react';
import {prefersReducedMotion} from '@/lib/motion.util';

const COUNT_DURATION_MS = 450;

const easeOutCubic = (progress: number): number => 1 - (1 - progress) ** 3;

// Cuenta desde el valor anterior hasta el nuevo (el precio "corre" al cambiar de escala)
export const useAnimatedNumber = (targetValue: number): number =>
{
    const [displayedValue, setDisplayedValue] = useState(targetValue);
    const startValueRef = useRef(targetValue);

    useEffect(() =>
    {
        const startValue = startValueRef.current;
        if (startValue === targetValue) return;

        // Con "reducir movimiento" la duración es 0: salta al valor final en el primer cuadro
        const duration  = prefersReducedMotion() ? 0 : COUNT_DURATION_MS;
        const startTime = performance.now();
        let animationFrame = 0;

        const tick = (now: number) =>
        {
            const progress     = duration ? Math.min((now - startTime) / duration, 1) : 1;
            const currentValue = Math.round(startValue + (targetValue - startValue) * easeOutCubic(progress));
            startValueRef.current = currentValue;
            setDisplayedValue(currentValue);
            if (progress < 1) animationFrame = requestAnimationFrame(tick);
        };

        animationFrame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(animationFrame);
    }, [targetValue]);

    return displayedValue;
};
