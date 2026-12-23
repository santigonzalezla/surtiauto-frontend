import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import ProductImage from '@/app/components/product/productimage/ProductImage';
import StatusPill from '@/app/components/admin/statuspill/StatusPill';
import {formatCOP} from '@/lib/format';
import {describeStock, describeTiers, productStatusPill} from '@/lib/admin-products.util';
import type {AdminProductCard} from '@/app/interfaces/interfaces';
import styles from './producttable.module.css';

// Tabla de productos del panel: toda la fila abre la edición (el enlace del nombre la cubre)
const ProductTable = ({products}: {products: AdminProductCard[]}) =>
(
    <div className={styles.scroll}>
        <table className={styles.table}>
            <thead>
                <tr>
                    <th scope="col">Producto</th>
                    <th scope="col" className={styles.optional}>Categoría</th>
                    <th scope="col">Precio base</th>
                    <th scope="col" className={styles.optional}>Escalas</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Estado</th>
                    <th scope="col"><span className="visually-hidden">Abrir</span></th>
                </tr>
            </thead>
            <tbody>
                {products.map(product =>
                {
                    const tierSummary = describeTiers(product);
                    return (
                        <tr key={product.id} className={styles.row}>
                            {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- la celda tiene el enlace con el nombre del producto */}
                            <td>
                                <div className={styles.product}>
                                    <span className={styles.thumb}><ProductImage src={product.mainImage?.url} alt="" sizes="44px"/></span>
                                    <span className={styles.productText}>
                                        <Link href={`/admin/productos/${product.id}`} className={styles.name}>{product.name}</Link>
                                        <span className={styles.sku}>{product.sku}</span>
                                    </span>
                                </div>
                            </td>
                            <td className={styles.optional}>{product.category.name}</td>
                            <td className={styles.price}>{formatCOP(product.basePrice)}</td>
                            <td className={styles.optional}>
                                {tierSummary ? <span className={styles.tiers}>{tierSummary}</span> : <span className={styles.muted}>Sin escalas</span>}
                            </td>
                            <td className={styles.stock} data-empty={product.stock === 0}>{describeStock(product.stock)}</td>
                            <td><StatusPill {...productStatusPill(product)}/></td>
                            <td className={styles.arrow}><ArrowUpRight aria-hidden="true"/></td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    </div>
);

export default ProductTable;
