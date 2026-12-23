'use client';

import Link from 'next/link';
import {ArrowUpRight, Clock, MessageCircle} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import {WhatsApp} from '@/app/components/svg';
import type {CartSummary as CartSummaryData} from '@/lib/cart.util';
import {formatCOP} from '@/lib/format';
import styles from './cartsummary.module.css';

interface CartSummaryProps
{
    summary:        CartSummaryData;
    isBusy:         boolean;
    isSubmitting:   boolean;
    onOrder:        () => void;
    orderPreview?:  string;                              // solo en la página: "Así llega tu pedido"
    fullCartLink?:  {href: string; onClick: () => void}; // solo en el drawer: "Ver carrito completo"
    isCompact?:     boolean;                             // hoja móvil: solo ahorro, total y botón
    afterHoursNotice?: string | null;                    // "Te respondemos mañana…" si el equipo no está atendiendo
}

// Resumen del pedido (Figma Resumen): subtotal sin escalas, ahorro, envío y total estimado
const CartSummary = ({summary, isBusy, isSubmitting, onOrder, orderPreview, fullCartLink, isCompact = false, afterHoursNotice}: CartSummaryProps) =>
(
    <div className={styles.summary} data-compact={isCompact}>
        <dl className={styles.rows}>
            <div className={`${styles.row} ${styles.secondaryRow}`}>
                <dt>Subtotal ({summary.unitCount} {summary.unitCount === 1 ? 'unidad' : 'unidades'})</dt>
                <dd>{formatCOP(summary.subtotal)}</dd>
            </div>
            {summary.savings > 0 && (
                <div className={styles.row}>
                    <dt>Ahorro por volumen</dt>
                    <dd className={styles.savings}>−{formatCOP(summary.savings)}</dd>
                </div>
            )}
            <div className={`${styles.row} ${styles.secondaryRow}`}>
                <dt>Envío</dt>
                <dd className={styles.shipping}>Se confirma por WhatsApp</dd>
            </div>
            <div className={`${styles.row} ${styles.totalRow}`}>
                <dt>Total estimado</dt>
                <dd className={styles.total} aria-busy={isBusy}>{formatCOP(summary.total)}</dd>
            </div>
        </dl>

        {afterHoursNotice && (
            <p className={styles.afterHours}><Clock aria-hidden="true"/> {afterHoursNotice}</p>
        )}

        <Button variant="dark" size="large" onClick={onOrder} icon={<WhatsApp/>} isFullWidth isDisabled={isSubmitting || summary.unitCount === 0}>
            {isSubmitting ? 'Preparando tu pedido…' : 'Pedir por WhatsApp'}
        </Button>

        {fullCartLink && (
            <Link href={fullCartLink.href} onClick={fullCartLink.onClick} className={styles.fullCartLink}>
                Ver carrito completo <ArrowUpRight aria-hidden="true"/>
            </Link>
        )}

        {orderPreview && (
            <figure className={styles.preview}>
                <figcaption><MessageCircle aria-hidden="true"/> Así llega tu pedido al chat de ventas</figcaption>
                <pre>{orderPreview}</pre>
            </figure>
        )}
    </div>
);

export default CartSummary;
