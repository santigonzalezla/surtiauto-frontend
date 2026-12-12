'use client';

import Link from 'next/link';
import {ShoppingCart} from 'lucide-react';
import {useCart} from '@/context/CartContext';
import styles from './cartbutton.module.css';

// El conteo vive en localStorage: en el servidor se pinta 0 y se actualiza al hidratar
const CartButton = () =>
{
    const {unitCount} = useCart();

    return (
        <Link href="/carrito" className={styles.cartButton} aria-label={`Carrito, ${unitCount} unidades`}>
            <ShoppingCart aria-hidden="true"/>
            <span className={styles.label}>Carrito</span>
            <span className={styles.count} aria-hidden="true">{unitCount}</span>
        </Link>
    );
};

export default CartButton;
