import type {CSSProperties} from 'react';
import {calculateStockLevel} from '@/lib/home-sections.util';
import styles from './stockbar.module.css';

// Barra de stock bajo (Figma StockBar): se vacía a medida que se acaban; se llena al entrar en pantalla
const StockBar = ({stock}: {stock: number}) =>
{
    const stockLevel = calculateStockLevel(stock);
    const label      = stock === 1 ? 'Queda 1 unidad' : `Quedan ${stock} unidades`;

    return (
        <div className={styles.stockBar}>
            <p className={styles.label}>{label}</p>
            <span className={styles.track} aria-hidden="true">
                <span className={styles.fill} style={{'--stock-level': `${stockLevel}%`} as CSSProperties}/>
            </span>
        </div>
    );
};

export default StockBar;
