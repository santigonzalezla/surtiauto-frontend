// Utilidades de movimiento del lado del cliente. Todas respetan "reducir movimiento" del sistema:
// el efecto se omite, pero el resultado (agregar, avisar) pasa igual.

export const CART_BUMP_EVENT = 'surtiauto:cart-bump';

const FLY_DURATION_MS = 650;

export const prefersReducedMotion = (): boolean =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// El primer destino visible: el botón del carrito del header (en móvil puede estar oculto)
const findCartTarget = (): HTMLElement | null =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-cart-target]')).find(element => element.getClientRects().length > 0) ?? null;

const announceCartBump = () => window.dispatchEvent(new Event(CART_BUMP_EVENT));

// La foto del producto vuela hasta el carrito y, al llegar, el contador rebota
export const flyToCart = (sourceImage: HTMLElement | null | undefined) =>
{
    const cartTarget = findCartTarget();
    if (!sourceImage || !cartTarget || prefersReducedMotion()) return announceCartBump();

    const sourceRect = sourceImage.getBoundingClientRect();
    const targetRect = cartTarget.getBoundingClientRect();
    if (sourceRect.width === 0) return announceCartBump();

    const flyingImage = sourceImage.cloneNode(true) as HTMLElement;
    const flySize     = Math.min(sourceRect.width, sourceRect.height, 160);
    Object.assign(flyingImage.style, {
        position:      'fixed',
        zIndex:        '200',
        top:           `${sourceRect.top + (sourceRect.height - flySize) / 2}px`,
        left:          `${sourceRect.left + (sourceRect.width - flySize) / 2}px`,
        width:         `${flySize}px`,
        height:        `${flySize}px`,
        objectFit:     'cover',
        borderRadius:  '22px',
        pointerEvents: 'none',
        boxShadow:     '0 20px 48px -8px rgba(11, 37, 69, .3)',
    });
    flyingImage.removeAttribute('srcset');
    document.body.appendChild(flyingImage);

    const deltaX = targetRect.left + targetRect.width / 2 - (sourceRect.left + sourceRect.width / 2);
    const deltaY = targetRect.top + targetRect.height / 2 - (sourceRect.top + sourceRect.height / 2);

    const flight = flyingImage.animate([
        {transform: 'translate(0, 0) scale(1)', opacity: 1},
        {transform: `translate(${deltaX * 0.55}px, ${deltaY * 0.35 - 60}px) scale(0.6)`, opacity: 1, offset: 0.55},
        {transform: `translate(${deltaX}px, ${deltaY}px) scale(0.12)`, opacity: 0.4},
    ], {duration: FLY_DURATION_MS, easing: 'cubic-bezier(0.5, 0, 0.75, 0)'});

    flight.onfinish = () =>
    {
        flyingImage.remove();
        announceCartBump();
    };
};
