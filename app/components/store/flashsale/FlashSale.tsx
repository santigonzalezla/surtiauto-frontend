import Link from 'next/link';
import {ArrowUpRight, Zap} from 'lucide-react';
import ProductCard from '@/app/components/product/productcard/ProductCard';
import Countdown from '@/app/components/store/countdown/Countdown';
import Overline from '@/app/components/store/overline/Overline';
import DragTrack from '@/app/components/ui/dragtrack/DragTrack';
import type {Section} from '@/app/interfaces/interfaces';
import {formatDayMonth} from '@/lib/format';
import {readLinkSetting, readNumberSetting} from '@/lib/home-sections.util';
import {calculateDiscountPercent} from '@/lib/price-tier.util';
import styles from './flashsale.module.css';

const VISIBLE_PRODUCTS = 4;

// Oferta relámpago (Figma 39:3225): fondo navy, cuenta regresiva y precio "antes" tachado.
// Ajustes: maxPerOrder (tope por pedido que se muestra en la tarjeta) y link ({label, href}).
const FlashSale = ({section}: {section: Section}) =>
{
    const titleId     = `section-${section.id}`;
    const maxPerOrder = readNumberSetting(section, 'maxPerOrder');
    const moreLink    = readLinkSetting(section, 'link');
    const hint        = maxPerOrder ? `Precio relámpago · máx. ${maxPerOrder} por pedido` : 'Precio relámpago';

    return (
        <section className={styles.flashSale} aria-labelledby={titleId}>
            <div className={styles.inner}>
                <header className={styles.header}>
                    <div className={styles.titles}>
                        <Overline icon={<Zap/>}>Oferta relámpago{section.endsAt && ` · hasta el ${formatDayMonth(section.endsAt)}`}</Overline>
                        <h2 id={titleId} className={styles.title}>{section.title}</h2>
                    </div>
                    {section.endsAt && <Countdown endsAt={section.endsAt}/>}
                </header>

                <DragTrack className={styles.products}>
                    {section.products.slice(0, VISIBLE_PRODUCTS).map(product =>
                    {
                        const discountPercent = product.compareAtPrice ? calculateDiscountPercent(product.compareAtPrice, product.basePrice) : 0;
                        return (
                            <li key={product.id} className={styles.item}>
                                <ProductCard product={product} badgeLabel={discountPercent > 0 ? `−${discountPercent}%` : undefined} hint={hint}/>
                            </li>
                        );
                    })}
                </DragTrack>

                <footer className={styles.footer}>
                    <p>Unidades limitadas por pedido · al terminar el contador, vuelve el precio normal</p>
                    {moreLink && (
                        <Link href={moreLink.href} className={styles.more}>
                            {moreLink.label}
                            <ArrowUpRight aria-hidden="true"/>
                        </Link>
                    )}
                </footer>
            </div>
        </section>
    );
};

export default FlashSale;
