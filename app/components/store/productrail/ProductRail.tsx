import ProductMini from '@/app/components/product/productmini/ProductMini';
import SectionHeading from '@/app/components/store/sectionheading/SectionHeading';
import Badge from '@/app/components/ui/badge/Badge';
import type {ProductCard} from '@/app/interfaces/interfaces';
import styles from './productrail.module.css';

interface ProductRailProps
{
    id:        string;
    title:     string;
    badge?:    string;
    products:  ProductCard[];
    link?:     {label: string; href: string};
}

// Riel horizontal con scroll nativo (arrastrable en táctil, con snap)
const ProductRail = ({id, title, badge, products, link}: ProductRailProps) =>
{
    if (!products.length) return null;

    return (
        <section className={styles.rail} aria-labelledby={id}>
            <SectionHeading id={id} title={title} aside={badge && <Badge>{badge}</Badge>} link={link}/>
            <ul className={styles.track}>
                {products.map(product => (
                    <li key={product.id} className={styles.item}><ProductMini product={product}/></li>
                ))}
            </ul>
        </section>
    );
};

export default ProductRail;
