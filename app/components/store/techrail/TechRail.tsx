'use client';

import Link from 'next/link';
import {useCallback, useEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import QuickAdd from '@/app/components/store/quickadd/QuickAdd';
import Overline from '@/app/components/store/overline/Overline';
import AnimatedPrice from '@/app/components/ui/animatedprice/AnimatedPrice';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {useDragScroll} from '@/hooks/useDragScroll';
import {formatCompactCOP} from '@/lib/format';
import {prefersReducedMotion} from '@/lib/motion.util';
import {buildPriceTierRanges, findBestTier} from '@/lib/price-tier.util';
import styles from './techrail.module.css';

interface TechRailProps
{
    products: ProductCard[];
}

const INITIAL_SELECTED_INDEX = 3;   // como en el Figma: el marco arranca en la cuarta pieza
const FRAME_PADDING_PX       = 20;

// Tarjeta "Detalle seleccionado": cambia con la pieza que tiene el marco
const SelectedDetail = ({product}: {product: ProductCard}) =>
{
    const bestTier        = findBestTier(product.priceTiers);
    const priceTierRanges = buildPriceTierRanges(product.basePrice, product.priceTiers);
    const addQuantity     = Math.min(bestTier?.minQuantity ?? 1, Math.max(product.stock, 1));

    return (
        <div key={product.id} className={styles.detailContent}>
            <p className={styles.detailBrand}>{product.brand} · {product.category.name}</p>
            <h3 className={styles.detailName}><Link href={`/producto/${product.slug}`}>{product.name}</Link></h3>
            <p className={styles.detailPrice}>
                <AnimatedPrice className={styles.detailAmount} amount={bestTier?.unitPrice ?? product.basePrice}/>
                <span>{bestTier ? `c/u comprando ${bestTier.minQuantity}+` : 'c/u'}</span>
            </p>
            {priceTierRanges.length > 0 && (
                <ul className={styles.miniTiers}>
                    {priceTierRanges.map(priceTierRange => (
                        <li key={priceTierRange.label} className={styles.miniTier} data-best={priceTierRange.isBest}>
                            <span className={styles.miniRange}>{priceTierRange.label.replace(' u', '')}</span>
                            <span className={styles.miniPrice}>{formatCompactCOP(priceTierRange.unitPrice)}</span>
                        </li>
                    ))}
                </ul>
            )}
            <QuickAdd product={product} quantity={addQuantity} label={addQuantity > 1 ? `Agregar ${addQuantity} al carrito` : 'Agregar al carrito'} size="large"/>
        </div>
    );
};

// Más pedidos · riel técnico (Figma 39:3044): grilla tipo plano, cada pieza con su referencia sobre
// un riel, y un marco de selección naranja que sigue el hover. Se arrastra con inercia o con las flechas.
const TechRail = ({products}: TechRailProps) =>
{
    const [selectedIndex, setSelectedIndex] = useState(Math.min(INITIAL_SELECTED_INDEX, products.length - 1));
    const trackRef  = useRef<HTMLUListElement>(null);
    const frameRef  = useRef<HTMLLIElement>(null);
    const itemRefs  = useRef<(HTMLLIElement | null)[]>([]);
    const detailRef = useRef<HTMLElement>(null);
    useDragScroll(trackRef);

    // El marco se mueve con transform (lo anima el CSS); se recalcula al cambiar la selección o el tamaño
    const placeFrame = useCallback(() =>
    {
        const selectedItem = itemRefs.current[selectedIndex];
        if (!selectedItem || !frameRef.current) return;
        frameRef.current.style.setProperty('--frame-x', `${selectedItem.offsetLeft - FRAME_PADDING_PX}px`);
        frameRef.current.style.setProperty('--frame-width', `${selectedItem.offsetWidth + FRAME_PADDING_PX * 2}px`);
    }, [selectedIndex]);

    useEffect(() =>
    {
        placeFrame();
        window.addEventListener('resize', placeFrame);
        return () => window.removeEventListener('resize', placeFrame);
    }, [placeFrame]);

    // Lleva la pieza al centro de la zona libre del riel: en escritorio la tarjeta de detalle tapa la
    // derecha, así que el centro queda a su izquierda. Se mueve solo el riel (scrollIntoView también
    // desplazaba la página de lado).
    const revealItem = (itemIndex: number) =>
    {
        const track = trackRef.current;
        const item  = itemRefs.current[itemIndex];
        if (!track || !item) return;

        const detailRect   = detailRef.current?.getBoundingClientRect();
        const trackRect    = track.getBoundingClientRect();
        const isOverlaying = detailRef.current !== null && getComputedStyle(detailRef.current).position === 'absolute';
        const visibleWidth = isOverlaying && detailRect ? detailRect.left - trackRect.left : track.clientWidth;
        const targetLeft   = item.offsetLeft - (visibleWidth - item.offsetWidth) / 2;

        track.scrollTo({left: Math.max(targetLeft, 0), behavior: prefersReducedMotion() ? 'auto' : 'smooth'});
    };

    const selectAndReveal = (nextIndex: number) =>
    {
        const boundedIndex = Math.min(Math.max(nextIndex, 0), products.length - 1);
        setSelectedIndex(boundedIndex);
        revealItem(boundedIndex);
    };

    const selectedProduct = products[selectedIndex];
    if (!selectedProduct) return null;

    return (
        <section className={styles.techRail} aria-labelledby="tech-rail-title" data-fly-scope="">
            <div className={styles.blueprint} aria-hidden="true">
                <span className={styles.crosshair} data-position="top-left"/>
                <span className={styles.crosshair} data-position="top-right"/>
                <span className={styles.crosshair} data-position="bottom-left"/>
                <span className={styles.crosshair} data-position="bottom-right"/>
            </div>

            <div className={styles.header}>
                <div className={styles.titles}>
                    <Overline>Selección · negocios y talleres</Overline>
                    <h2 id="tech-rail-title" className={styles.title}>Lo más pedido por quienes surten</h2>
                </div>
                <div className={styles.controls}>
                    <button type="button" className={styles.control} onClick={() => selectAndReveal(selectedIndex - 1)} disabled={selectedIndex === 0} aria-label="Pieza anterior">
                        <ChevronLeft aria-hidden="true"/>
                    </button>
                    <button type="button" className={styles.control} onClick={() => selectAndReveal(selectedIndex + 1)} disabled={selectedIndex === products.length - 1} aria-label="Pieza siguiente">
                        <ChevronRight aria-hidden="true"/>
                    </button>
                </div>
            </div>

            <div className={styles.stage}>
                <span className={styles.railLine} aria-hidden="true"/>
                <ul ref={trackRef} className={styles.track} aria-label="Lo más pedido">
                    {products.map((product, productIndex) => (
                        <li
                            key={product.id}
                            ref={itemElement => { itemRefs.current[productIndex] = itemElement; }}
                            className={styles.item}
                            data-selected={productIndex === selectedIndex}
                            data-fly-source={productIndex === selectedIndex ? '' : undefined}
                        >
                            <button
                                type="button"
                                className={styles.piece}
                                onPointerEnter={pointerEvent => pointerEvent.pointerType === 'mouse' && setSelectedIndex(productIndex)}
                                onFocus={() => setSelectedIndex(productIndex)}
                                onClick={() => setSelectedIndex(productIndex)}
                                aria-pressed={productIndex === selectedIndex}
                                aria-label={`Ver detalle de ${product.name}`}
                            >
                                <span className={styles.tile}>
                                    <ProductImage src={product.mainImage?.url} alt="" sizes="190px"/>
                                </span>
                                <span className={styles.reference}>{product.sku}</span>
                            </button>
                        </li>
                    ))}
                    <li ref={frameRef} className={styles.frame} aria-hidden="true">
                        <span className={styles.frameLabel}>{selectedProduct.sku}</span>
                        <span className={styles.handle} data-position="top-left"/>
                        <span className={styles.handle} data-position="top-center"/>
                        <span className={styles.handle} data-position="top-right"/>
                        <span className={styles.handle} data-position="middle-left"/>
                        <span className={styles.handle} data-position="middle-right"/>
                        <span className={styles.handle} data-position="bottom-left"/>
                        <span className={styles.handle} data-position="bottom-center"/>
                        <span className={styles.handle} data-position="bottom-right"/>
                    </li>
                </ul>

                <aside ref={detailRef} className={styles.detail} aria-live="polite" aria-label="Detalle seleccionado">
                    <SelectedDetail product={selectedProduct}/>
                </aside>
            </div>

            <div className={styles.hint}>
                <span className={styles.dashes} aria-hidden="true">
                    {products.map((product, productIndex) => <span key={product.id} className={styles.dash} data-active={productIndex === selectedIndex}/>)}
                </span>
                <span>Arrastra para explorar · {selectedIndex + 1} de {products.length}</span>
            </div>
        </section>
    );
};

export default TechRail;
