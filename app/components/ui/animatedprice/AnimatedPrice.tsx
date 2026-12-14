'use client';

import {useAnimatedNumber} from '@/hooks/useAnimatedNumber';
import {formatCOP} from '@/lib/format';

interface AnimatedPriceProps
{
    amount:     number;
    className?: string;
}

// Precio que cuenta hasta el valor nuevo. Los lectores de pantalla leen solo el valor final.
const AnimatedPrice = ({amount, className}: AnimatedPriceProps) =>
{
    const displayedAmount = useAnimatedNumber(amount);

    return (
        <span className={className}>
            <span aria-hidden="true">{formatCOP(displayedAmount)}</span>
            <span className="visually-hidden">{formatCOP(amount)}</span>
        </span>
    );
};

export default AnimatedPrice;
