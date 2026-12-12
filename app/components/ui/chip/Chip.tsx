import Link from 'next/link';
import styles from './chip.module.css';

// Chip de categoría o filtro. Seleccionado = filtro activo.
interface ChipProps
{
    label:       string;
    href:        string;
    isSelected?: boolean;
}

const Chip = ({label, href, isSelected = false}: ChipProps) =>
(
    <Link href={href} className={styles.chip} data-selected={isSelected} aria-current={isSelected ? 'page' : undefined}>
        {label}
    </Link>
);

export default Chip;
