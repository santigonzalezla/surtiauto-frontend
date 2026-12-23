import styles from './statuspill.module.css';

export type StatusPillTone = 'accent' | 'dark' | 'light' | 'danger' | 'muted';

interface StatusPillProps
{
    label:   string;
    tone:    StatusPillTone;
    hasDot?: boolean;   // sin punto para etiquetas que no son un estado (el rol de un usuario)
}

// Pastilla de estado con punto (Publicado, Pendiente, Atendido, Sin stock, Borrador…).
// El texto siempre acompaña al color: nunca se indica un estado solo con color.
const StatusPill = ({label, tone, hasDot = true}: StatusPillProps) =>
(
    <span className={styles.pill} data-tone={tone} data-dot={hasDot}>{label}</span>
);

export default StatusPill;
