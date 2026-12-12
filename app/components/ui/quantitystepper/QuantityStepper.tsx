'use client';

import {Minus, Plus} from '@/app/components/svg';
import styles from './quantitystepper.module.css';

interface QuantityStepperProps
{
    quantity:    number;
    maxQuantity: number;
    onChange:    (quantity: number) => void;
    label:       string;   // nombre del producto, para lectores de pantalla
}

const QuantityStepper = ({quantity, maxQuantity, onChange, label}: QuantityStepperProps) =>
{
    const handleDecrease = () => onChange(Math.max(1, quantity - 1));
    const handleIncrease = () => onChange(Math.min(maxQuantity, quantity + 1));

    return (
        <fieldset className={styles.stepper}>
            <legend className="visually-hidden">Cantidad de {label}</legend>
            <button type="button" className={styles.control} onClick={handleDecrease} disabled={quantity <= 1} aria-label="Quitar una unidad">
                <Minus aria-hidden="true"/>
            </button>
            <output className={styles.value} aria-live="polite">{quantity}</output>
            <button type="button" className={styles.control} onClick={handleIncrease} disabled={quantity >= maxQuantity} aria-label="Agregar una unidad">
                <Plus aria-hidden="true"/>
            </button>
        </fieldset>
    );
};

export default QuantityStepper;
