import type {SpecRow} from '@/lib/product-detail.util';
import styles from './productspecs.module.css';

// Tabla de especificaciones (Figma Tabla): texto real en el HTML, lo que más leen buscadores y LLM
const ProductSpecs = ({specRows}: {specRows: SpecRow[]}) =>
(
    <table className={styles.table}>
        <caption className="visually-hidden">Especificaciones</caption>
        <tbody>
            {specRows.map(specRow => (
                <tr key={specRow.label} className={styles.row}>
                    <th scope="row" className={styles.label}>{specRow.label}</th>
                    <td className={styles.value} data-code={specRow.isCode ?? false}>{specRow.value}</td>
                </tr>
            ))}
        </tbody>
    </table>
);

export default ProductSpecs;
