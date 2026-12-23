'use client';

import Link from 'next/link';
import {useEffect, useRef} from 'react';
import {ShoppingCart, X} from 'lucide-react';
import CartLine from '@/app/components/cart/cartline/CartLine';
import CartNudge from '@/app/components/cart/cartnudge/CartNudge';
import CartSummary from '@/app/components/cart/cartsummary/CartSummary';
import {useCart} from '@/context/CartContext';
import {useCartView} from '@/hooks/useCartView';
import {useWhatsAppOrder} from '@/hooks/useWhatsAppOrder';
import {useAfterHoursNotice} from '@/context/StoreSettingsContext';
import styles from './cartdrawer.module.css';

// Carrito lateral (Figma Cart Drawer; en móvil, hoja inferior Cart Sheet Mobile).
// <dialog> nativo con showModal: atrapa el foco, cierra con Escape y deja el fondo inerte.
const CartDrawer = () =>
{
    const {isDrawerOpen, closeDrawer} = useCart();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const {cartLineViews, summary, nudge, isQuoting} = useCartView(isDrawerOpen);
    const {submitOrder, isSubmitting} = useWhatsAppOrder();
    const afterHoursNotice           = useAfterHoursNotice();

    useEffect(() =>
    {
        const dialogElement = dialogRef.current;
        if (!dialogElement) return;
        if (isDrawerOpen && !dialogElement.open) dialogElement.showModal();
        if (!isDrawerOpen && dialogElement.open) dialogElement.close();
    }, [isDrawerOpen]);

    // Clic en el fondo oscuro (fuera del panel) cierra
    const handleBackdropClick = (clickEvent: React.MouseEvent<HTMLDialogElement>) =>
    {
        if (clickEvent.target === dialogRef.current) closeDrawer();
    };

    const productCount = cartLineViews.length;

    return (
        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- Escape ya cierra el dialog; el clic es solo para el fondo
        <dialog ref={dialogRef} className={styles.drawer} aria-labelledby="cart-drawer-title" onClose={closeDrawer} onClick={handleBackdropClick}>
            <div className={styles.panel}>
                <header className={styles.header}>
                    <span className={styles.handle} aria-hidden="true"/>
                    <div className={styles.titleGroup}>
                        <h2 id="cart-drawer-title" className={styles.title}>Tu carrito</h2>
                        {productCount > 0 && (
                            <span className={styles.count}>{productCount} {productCount === 1 ? 'producto' : 'productos'} · {summary.unitCount} u</span>
                        )}
                    </div>
                    <button type="button" className={styles.close} onClick={closeDrawer} aria-label="Cerrar carrito">
                        <X aria-hidden="true"/>
                    </button>
                </header>

                {productCount === 0
                    ? (
                        <div className={styles.empty}>
                            <span className={styles.emptyIcon} aria-hidden="true"><ShoppingCart/></span>
                            <p className={styles.emptyTitle}>Tu carrito está vacío</p>
                            <p className={styles.emptyText}>Agrega productos y mira cómo baja el precio por unidad entre más llevas.</p>
                            <Link href="/catalogo" className={styles.emptyLink} onClick={closeDrawer}>Ver el catálogo</Link>
                        </div>
                    )
                    : (
                        <>
                            {nudge && <CartNudge nudge={nudge} tone="banner"/>}
                            <ul className={styles.lines}>
                                {cartLineViews.map(cartLineView => (
                                    <li key={cartLineView.cartItem.productId}><CartLine cartLineView={cartLineView} layout="card" onNavigate={closeDrawer}/></li>
                                ))}
                            </ul>
                            <footer className={styles.footer}>
                                <CartSummary
                                    summary={summary}
                                    isBusy={isQuoting}
                                    isSubmitting={isSubmitting}
                                    onOrder={() => void submitOrder()}
                                    fullCartLink={{href: '/carrito', onClick: closeDrawer}}
                                    afterHoursNotice={afterHoursNotice}
                                    isCompact
                                />
                            </footer>
                        </>
                    )}
            </div>
        </dialog>
    );
};

export default CartDrawer;
