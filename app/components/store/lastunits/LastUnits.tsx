import {Hourglass} from 'lucide-react';
import ProductCard from '@/app/components/product/productcard/ProductCard';
import Overline from '@/app/components/store/overline/Overline';
import SectionHeading from '@/app/components/store/sectionheading/SectionHeading';
import StockBar from '@/app/components/store/stockbar/StockBar';
import DragTrack from '@/app/components/ui/dragtrack/DragTrack';
import type {Section} from '@/app/interfaces/interfaces';
import {readLinkSetting} from '@/lib/home-sections.util';
import styles from './lastunits.module.css';

const VISIBLE_PRODUCTS = 4;

// Últimas unidades (Figma 38:1734): stock bajo real, con la barra de lo que queda bajo cada tarjeta.
// Los agotados no se muestran: el bloque es para comprar ya.
const LastUnits = ({section}: {section: Section}) =>
{
    const titleId  = `section-${section.id}`;
    const products = section.products.filter(product => product.isInStock).slice(0, VISIBLE_PRODUCTS);
    if (!products.length) return null;

    return (
        <section className={styles.lastUnits} aria-labelledby={titleId}>
            <div className={styles.heading}>
                <Overline tone="danger" icon={<Hourglass/>}>Últimas unidades</Overline>
                <SectionHeading id={titleId} title={section.title} link={readLinkSetting(section, 'link')}/>
            </div>
            <DragTrack className={styles.products}>
                {products.map(product => (
                    <li key={product.id} className={styles.item}>
                        <ProductCard product={product} badgeLabel="Últimas"/>
                        <StockBar stock={product.stock}/>
                    </li>
                ))}
            </DragTrack>
        </section>
    );
};

export default LastUnits;
