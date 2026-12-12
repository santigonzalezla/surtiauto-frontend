import Link from 'next/link';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import Badge from '@/app/components/ui/badge/Badge';
import type {Category} from '@/app/interfaces/interfaces';
import styles from './categorycard.module.css';

const CategoryCard = ({category}: {category: Category}) =>
(
    <Link href={`/categoria/${category.slug}`} className={styles.card}>
        <span className={styles.text}>
            <span className={styles.copy}>
                <span className={styles.name}>{category.name}</span>
                {category.description && <span className={styles.description}>{category.description}</span>}
            </span>
            <Badge tone="neutral">{category.productCount} {category.productCount === 1 ? 'producto' : 'productos'}</Badge>
        </span>
        <span className={styles.media}>
            <ProductImage src={category.imageUrl} alt={category.name} sizes="148px"/>
        </span>
    </Link>
);

export default CategoryCard;
