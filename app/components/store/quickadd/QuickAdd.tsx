'use client';

import {useRef} from 'react';
import {ShoppingBag} from 'lucide-react';
import Button, {type ButtonVariant} from '@/app/components/ui/button/Button';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {useCart} from '@/context/CartContext';
import {formatCOP} from '@/lib/format';
import {flyToCart} from '@/lib/motion.util';
import {notifyEvent} from '@/lib/notify';
import {calculatePriceTierState} from '@/lib/price-tier.util';

interface QuickAddProps
{
    product:   ProductCard;
    quantity?: number;
    label:     string;
    variant?:  ButtonVariant;
    size?:     'large' | 'medium';
}

// Botón de agregar con una cantidad fija (kits, "Agregar 12 al carrito" del riel técnico).
// La foto que vuela es la marcada con data-fly-source dentro del bloque (data-fly-scope), o la primera que tenga.
const QuickAdd = ({product, quantity = 1, label, variant = 'primary', size = 'medium'}: QuickAddProps) =>
{
    const anchorRef                = useRef<HTMLSpanElement>(null);
    const {addProduct, openDrawer} = useCart();
    const allowedQuantity          = Math.min(quantity, product.stock);

    if (!product.isInStock) return <Button variant="secondary" size={size} isDisabled>Agotado por ahora</Button>;

    const handleAdd = () =>
    {
        const {unitPrice} = calculatePriceTierState(product.basePrice, product.priceTiers, allowedQuantity);
        addProduct(product, allowedQuantity);
        const flyScope = anchorRef.current?.closest('[data-fly-scope]');
        flyToCart(flyScope?.querySelector<HTMLElement>('[data-fly-source] img') ?? flyScope?.querySelector<HTMLElement>('img'));
        notifyEvent({
            title:   'Agregado al carrito',
            message: `${allowedQuantity} × ${product.name} · ${formatCOP(unitPrice)} c/u`,
            image:   product.mainImage?.url,
            action:  {label: 'Ver carrito', onClick: openDrawer},
        });
    };

    return (
        <span ref={anchorRef} style={{display: 'contents'}}>
            <Button variant={variant} size={size} onClick={handleAdd} icon={<ShoppingBag/>}>{label}</Button>
        </span>
    );
};

export default QuickAdd;
