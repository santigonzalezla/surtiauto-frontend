'use client';

import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import {ArrowUpRight, ShoppingCart} from 'lucide-react';
import CartLine from '@/app/components/cart/cartline/CartLine';
import CartNudge from '@/app/components/cart/cartnudge/CartNudge';
import CartSummary from '@/app/components/cart/cartsummary/CartSummary';
import Button from '@/app/components/ui/button/Button';
import {useCartView} from '@/hooks/useCartView';
import {useWhatsAppOrder} from '@/hooks/useWhatsAppOrder';
import {useAfterHoursNotice, useStoreSettings} from '@/context/StoreSettingsContext';
import {trackViewCart} from '@/lib/analytics/track';
import {buildOrderItemsText} from '@/lib/cart.util';
import {fillOrderTemplate} from '@/lib/store-settings.util';
import {formatCOP} from '@/lib/format';
import styles from './cartpageview.module.css';

const NOTE_MAX_LENGTH = 300;

// Página del carrito (Figma Cart Page): líneas, nota para el asesor y resumen con la vista previa del mensaje
const CartPageView = () =>
{
    const {cartLineViews, summary, nudge, isQuoting, isHydrated} = useCartView(true);
    const {submitOrder, isSubmitting}     = useWhatsAppOrder();
    const {whatsapp}                      = useStoreSettings();
    const afterHoursNotice                = useAfterHoursNotice();
    const [customerNote, setCustomerNote] = useState('');
    const hasTrackedViewRef               = useRef(false);

    // view_cart una vez, cuando ya se leyó el carrito guardado
    useEffect(() =>
    {
        if (!isHydrated || hasTrackedViewRef.current) return;
        hasTrackedViewRef.current = true;
        trackViewCart(cartLineViews.map(cartLineView => cartLineView.cartItem));
    }, [isHydrated, cartLineViews]);

    // Antes de leer localStorage no se sabe si hay productos: no se muestra "vacío" de mentiras
    if (!isHydrated) return <div className={styles.loading} aria-busy="true"/>;

    if (cartLineViews.length === 0)
        return (
            <section className={styles.empty}>
                <span className={styles.emptyIcon} aria-hidden="true"><ShoppingCart/></span>
                <h1 className={styles.emptyTitle}>Tu carrito está vacío</h1>
                <p className={styles.emptyText}>Agrega productos y mira cómo baja el precio por unidad entre más llevas.</p>
                <Button href="/catalogo" size="large">Ver el catálogo</Button>
            </section>
        );

    const productCount = cartLineViews.length;

    return (
        <div className={styles.layout}>
            <section className={styles.main} aria-labelledby="cart-title">
                <header className={styles.header}>
                    <div>
                        <h1 id="cart-title" className={styles.title}>Tu carrito</h1>
                        <p className={styles.subtitle}>
                            {productCount} {productCount === 1 ? 'producto' : 'productos'} · {summary.unitCount} {summary.unitCount === 1 ? 'unidad' : 'unidades'}
                            {summary.savings > 0 && <> · ya ahorras {formatCOP(summary.savings)} por volumen</>}
                        </p>
                    </div>
                    <Link href="/catalogo" className={styles.keepShopping}>Seguir comprando <ArrowUpRight aria-hidden="true"/></Link>
                </header>

                {nudge && <CartNudge nudge={nudge} tone="card"/>}

                <div className={styles.columns} aria-hidden="true">
                    <span>Producto</span>
                    <span>Cantidad</span>
                    <span>Total</span>
                </div>

                <ul className={styles.lines}>
                    {cartLineViews.map(cartLineView => (
                        <li key={cartLineView.cartItem.productId}><CartLine cartLineView={cartLineView} layout="row"/></li>
                    ))}
                </ul>

                <label className={styles.note}>
                    <span className={styles.noteLabel}>Nota para el asesor (opcional)</span>
                    <textarea
                        className={styles.noteInput}
                        value={customerNote}
                        onChange={changeEvent => setCustomerNote(changeEvent.target.value)}
                        maxLength={NOTE_MAX_LENGTH}
                        rows={2}
                        placeholder="Ej.: necesito factura a nombre de la empresa, entregar en Bogotá…"
                    />
                </label>
            </section>

            <aside className={styles.aside} aria-labelledby="summary-title">
                <h2 id="summary-title" className={styles.asideTitle}>Resumen del pedido</h2>
                <CartSummary
                    summary={summary}
                    isBusy={isQuoting}
                    isSubmitting={isSubmitting}
                    onOrder={() => void submitOrder(customerNote)}
                    orderPreview={fillOrderTemplate(whatsapp.orderTemplate, {itemsText: buildOrderItemsText(cartLineViews, formatCOP), totalText: formatCOP(summary.total), note: customerNote.trim()})}
                    afterHoursNotice={afterHoursNotice}
                />
            </aside>
        </div>
    );
};

export default CartPageView;
