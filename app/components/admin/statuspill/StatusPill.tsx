import styles from './statuspill.module.css';

export type StatusPillTone = 'accent' | 'dark' | 'light' | 'danger' | 'muted';

interface StatusPillProps
{
    label: string;
    tone:  StatusPillTone;
}

// Pastilla de estado con punto (Publicado, Pendiente, Atendido, Sin stock, Borrador…).
// El texto siempre acompaña al color: nunca se indica un estado solo con color.
const StatusPill = ({label, tone}: StatusPillProps) =>
(
    <span className={styles.pill} data-tone={tone}>{label}</span>
);

export default StatusPill;
