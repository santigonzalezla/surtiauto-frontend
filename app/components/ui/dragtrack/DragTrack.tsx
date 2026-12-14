'use client';

import {useRef, type ReactNode} from 'react';
import {useDragScroll} from '@/hooks/useDragScroll';
import styles from './dragtrack.module.css';

interface DragTrackProps
{
    children:   ReactNode;
    className?: string;
    label?:     string;
}

// Lista con scroll horizontal que se arrastra con el mouse (con inercia) y se desliza con el dedo
const DragTrack = ({children, className, label}: DragTrackProps) =>
{
    const trackRef = useRef<HTMLUListElement>(null);
    useDragScroll(trackRef);

    return (
        <ul ref={trackRef} className={`${styles.track} ${className ?? ''}`} aria-label={label}>
            {children}
        </ul>
    );
};

export default DragTrack;
