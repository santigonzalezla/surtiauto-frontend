'use client';

import Link from 'next/link';
import type {MouseEvent} from 'react';
import {ShoppingCart} from 'lucide-react';
import {useCart} from '@/context/CartContext';
import styles from './cartbutton.module.css';

// Abre el carrito lateral. Es un enlace a /carrito: sin JavaScript, o con Ctrl/Cmd+clic, abre la página.
// El conteo vive en localStorage: en el servidor se pinta 0 y se actualiza al hidratar.
const CartButton = () =>
{
    const {unitCount, openDrawer} = useCart();

    const handleClick = (clickEvent: MouseEvent<HTMLAnchorElement>) =>
    {
        if (clickEvent.metaKey || clickEvent.ctrlKey || clickEvent.shiftKey || clickEvent.button !== 0) return;
        clickEvent.preventDefault();
        openDrawer();
    };

    return (
        <Link href="/carrito" className={styles.cartButton} onClick={handleClick} aria-label={`Abrir carrito, ${unitCount} unidades`} aria-haspopup="dialog">
            <ShoppingCart aria-hidden="true"/>
            <span className={styles.label}>Carrito</span>
            <span className={styles.count} aria-hidden="true">{unitCount}</span>
        </Link>
    );
};

export default CartButton;
