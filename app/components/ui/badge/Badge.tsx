import type {ReactNode} from 'react';
import styles from './badge.module.css';

// Accent: descuento o escala activa · Glass: sobre fotos · Neutral: conteos
interface BadgeProps
{
    children:   ReactNode;
    tone?:      'accent' | 'glass' | 'neutral';
    size?:      'medium' | 'small';
    className?: string;
}

const Badge = ({children, tone = 'accent', size = 'medium', className = ''}: BadgeProps) =>
(
    <span className={`${styles.badge} ${className}`} data-tone={tone} data-size={size}>{children}</span>
);

export default Badge;
