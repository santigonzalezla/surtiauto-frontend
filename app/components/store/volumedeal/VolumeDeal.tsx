import ProductCard from '@/app/components/product/productcard/ProductCard';
import Overline from '@/app/components/store/overline/Overline';
import VolumeExample from '@/app/components/store/volumeexample/VolumeExample';
import Button from '@/app/components/ui/button/Button';
import DragTrack from '@/app/components/ui/dragtrack/DragTrack';
import type {Section} from '@/app/interfaces/interfaces';
import {readLinkSetting} from '@/lib/home-sections.util';
import styles from './volumedeal.module.css';

const MIN_TIERS_FOR_EXAMPLE = 2;

// Compra por volumen (Figma 39:3247): a la izquierda explica las escalas con un ejemplo que se
// puede tocar; a la derecha, un riel arrastrable con los productos del bloque.
const VolumeDeal = ({section}: {section: Section}) =>
{
    const titleId        = `section-${section.id}`;
    const exampleProduct = section.products.find(product => product.priceTiers.length >= MIN_TIERS_FOR_EXAMPLE)
        ?? section.products.find(product => product.priceTiers.length > 0);
    const moreLink       = readLinkSetting(section, 'link') ?? {label: 'Ver todo por volumen', href: '/catalogo?volumen=1'};

    return (
        <section className={styles.volumeDeal} aria-labelledby={titleId}>
            <div className={styles.inner}>
                <div className={styles.intro}>
                    <Overline tone="muted">Compra por volumen</Overline>
                    <h2 id={titleId} className={styles.title}>{section.title}</h2>
                    {section.subtitle && <p className={styles.subtitle}>{section.subtitle}</p>}
                    {exampleProduct && <VolumeExample product={exampleProduct}/>}
                    <Button href={moreLink.href} variant="dark" size="large">{moreLink.label}</Button>
                </div>

                <DragTrack className={styles.products} label={`Productos de ${section.title}`}>
                    {section.products.map(product => (
                        <li key={product.id} className={styles.item}><ProductCard product={product}/></li>
                    ))}
                </DragTrack>
            </div>
        </section>
    );
};

export default VolumeDeal;
