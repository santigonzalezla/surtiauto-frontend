'use client';

import Link from 'next/link';
import {useEffect, useRef, type MouseEvent} from 'react';
import {ShoppingCart} from 'lucide-react';
import {useCart} from '@/context/CartContext';
import {CART_BUMP_EVENT, prefersReducedMotion} from '@/lib/motion.util';
import styles from './cartbutton.module.css';

// Abre el carrito lateral. Es un enlace a /carrito: sin JavaScript, o con Ctrl/Cmd+clic, abre la página.
// El conteo vive en localStorage: en el servidor se pinta 0 y se actualiza al hidratar.
const CartButton = () =>
{
    const {unitCount, openDrawer} = useCart();
    const countRef                = useRef<HTMLSpanElement>(null);

    // Rebote del contador cuando llega un producto al carrito (lo avisa flyToCart)
    useEffect(() =>
    {
        const bumpCount = () =>
        {
            if (prefersReducedMotion()) return;
            countRef.current?.animate(
                [{transform: 'scale(1)'}, {transform: 'scale(1.35)'}, {transform: 'scale(0.92)'}, {transform: 'scale(1)'}],
                {duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)'},
            );
        };
        window.addEventListener(CART_BUMP_EVENT, bumpCount);
        return () => window.removeEventListener(CART_BUMP_EVENT, bumpCount);
    }, []);

    const handleClick = (clickEvent: MouseEvent<HTMLAnchorElement>) =>
    {
        if (clickEvent.metaKey || clickEvent.ctrlKey || clickEvent.shiftKey || clickEvent.button !== 0) return;
        clickEvent.preventDefault();
        openDrawer();
    };

    return (
        <Link href="/carrito" className={styles.cartButton} onClick={handleClick} aria-label={`Abrir carrito, ${unitCount} unidades`} aria-haspopup="dialog" data-cart-target="">
            <ShoppingCart aria-hidden="true"/>
            <span className={styles.label}>Carrito</span>
            <span ref={countRef} className={styles.count} aria-hidden="true">{unitCount}</span>
        </Link>
    );
};

export default CartButton;
