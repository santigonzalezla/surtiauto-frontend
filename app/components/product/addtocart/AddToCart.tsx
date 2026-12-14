'use client';

import {useRef, useState} from 'react';
import Button from '@/app/components/ui/button/Button';
import QuantityStepper from '@/app/components/ui/quantitystepper/QuantityStepper';
import {ShoppingBag} from 'lucide-react';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {useCart} from '@/context/CartContext';
import {formatCOP} from '@/lib/format';
import {flyToCart} from '@/lib/motion.util';
import {notifyEvent} from '@/lib/notify';
import {calculatePriceTierState} from '@/lib/price-tier.util';
import styles from './addtocart.module.css';

interface AddToCartProps
{
    product: ProductCard;
}

// Isla cliente de la tarjeta: cantidad + agregar. El resto de la tarjeta es server component.
const AddToCart = ({product}: AddToCartProps) =>
{
    const [quantity, setQuantity] = useState(1);
    const rowRef                  = useRef<HTMLDivElement>(null);
    const {addProduct, openDrawer} = useCart();

    if (!product.isInStock)
        return <p className={styles.soldOut}>Agotado por ahora</p>;

    const handleAdd = () =>
    {
        const {unitPrice} = calculatePriceTierState(product.basePrice, product.priceTiers, quantity);
        addProduct(product, quantity);
        flyToCart(rowRef.current?.closest('article')?.querySelector<HTMLElement>('img'));
        notifyEvent({
            title:   'Agregado al carrito',
            message: `${quantity} × ${product.name} · ${formatCOP(unitPrice)} c/u`,
            image:   product.mainImage?.url,
            action:  {label: 'Ver carrito', onClick: openDrawer},
        });
        setQuantity(1);
    };

    return (
        <div ref={rowRef} className={styles.row}>
            <QuantityStepper quantity={quantity} maxQuantity={product.stock} onChange={setQuantity} label={product.name}/>
            <Button onClick={handleAdd} icon={<ShoppingBag/>} isFullWidth>Agregar</Button>
        </div>
    );
};

export default AddToCart;
