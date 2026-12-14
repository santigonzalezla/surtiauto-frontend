import Image from 'next/image';
import {Package} from 'lucide-react';
import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import type {DashboardActivity} from '@/app/interfaces/interfaces';
import styles from './topproducts.module.css';

interface TopProductsProps
{
    products: DashboardActivity['topProducts'];
    days:     number;
}

// Unidades pedidas por producto; la barra es proporcional al primero de la lista
const TopProducts = ({products, days}: TopProductsProps) =>
{
    const maxUnits = products[0]?.units ?? 0;

    return (
        <PanelCard title="Productos más pedidos" subtitle={`Unidades en pedidos · ${days === 1 ? 'hoy' : `${days} días`}`}>
            {products.length === 0 ? (
                <p className={styles.empty}>Cuando lleguen pedidos por WhatsApp verás aquí lo que más se pide.</p>
            ) : (
                <ol className={styles.list}>
                    {products.map(product => (
                        <li key={product.productId} className={styles.item}>
                            <span className={styles.thumb}>
                                {product.imageUrl
                                    ? <Image src={product.imageUrl} alt="" width={40} height={40} className={styles.image}/>
                                    : <Package aria-hidden="true"/>}
                            </span>
                            <span className={styles.body}>
                                <span className={styles.row}>
                                    <span className={styles.name}>{product.name}</span>
                                    <span className={styles.units}>{product.units} u</span>
                                </span>
                                <span className={styles.track} aria-hidden="true">
                                    <span className={styles.fill} style={{width: `${product.units / maxUnits * 100}%`}}/>
                                </span>
                            </span>
                        </li>
                    ))}
                </ol>
            )}
        </PanelCard>
    );
};

export default TopProducts;
