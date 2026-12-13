'use client';

import {ShoppingBag} from 'lucide-react';
import {useCart} from '@/context/CartContext';
import type {NextTierNudge} from '@/lib/cart.util';
import {formatCOP} from '@/lib/format';
import styles from './cartnudge.module.css';

interface CartNudgeProps
{
    nudge: NextTierNudge;
    tone:  'banner' | 'card';   // banner: franja naranja del drawer · card: recuadro punteado
}

// "Te faltan 3 para $284.000 c/u" con el botón que las agrega: el empujón a la siguiente escala
const CartNudge = ({nudge, tone}: CartNudgeProps) =>
{
    const {updateQuantity} = useCart();
    const {cartItem, missingUnits, nextUnitPrice, extraSavings} = nudge;
    const unitWord = missingUnits === 1 ? 'unidad' : 'unidades';

    return (
        <div className={styles.nudge} data-tone={tone} aria-live="polite">
            {tone === 'banner' && <ShoppingBag aria-hidden="true" className={styles.icon}/>}
            <p className={styles.text}>
                <strong>Te faltan {missingUnits} {unitWord} de {cartItem.name} para {formatCOP(nextUnitPrice)} c/u</strong>
                {tone === 'card' && extraSavings > 0 && <span>Ahorras {formatCOP(extraSavings)} más en el pedido</span>}
            </p>
            <button
                type="button"
                className={styles.add}
                onClick={() => updateQuantity(cartItem.productId, cartItem.quantity + missingUnits)}
                aria-label={`Agregar ${missingUnits} ${unitWord} de ${cartItem.name}`}
            >
                +{missingUnits}
            </button>
        </div>
    );
};

export default CartNudge;
