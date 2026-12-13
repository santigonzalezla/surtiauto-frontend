import {ListFilter, Search, Truck} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import {WhatsApp} from '@/app/components/svg';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import styles from './catalogempty.module.css';

interface CatalogEmptyProps
{
    categoryName?:     string;
    activeFilterCount: number;
    clearFiltersHref:  string;
}

// Sin resultados (Figma Estado vacío): nunca un callejón sin salida, siempre una acción para seguir
const CatalogEmpty = ({categoryName, activeFilterCount, clearFiltersHref}: CatalogEmptyProps) =>
{
    const hasFilters   = activeFilterCount > 0;
    const askMessage   = categoryName ? `Hola, busco un producto de ${categoryName.toLowerCase()} que no encuentro en la tienda.` : 'Hola, busco un producto que no encuentro en la tienda.';

    return (
        <section className={styles.empty} aria-labelledby="empty-title">
            <span className={styles.icon} aria-hidden="true"><Search/></span>
            <h2 id="empty-title" className={styles.title}>
                {hasFilters ? 'No hay productos con estos filtros' : `Aún no hay productos${categoryName ? ` en ${categoryName.toLowerCase()}` : ''}`}
            </h2>
            <p className={styles.text}>
                {hasFilters
                    ? 'Prueba quitando algún filtro o escríbenos: si no lo tenemos en stock, lo conseguimos con nuestros proveedores.'
                    : 'Estamos cargando el catálogo. Escríbenos y te ayudamos a encontrar lo que necesitas.'}
            </p>

            <ul className={styles.tips}>
                {hasFilters && (
                    <li className={styles.tip}>
                        <ListFilter aria-hidden="true"/>
                        <strong>Quita algún filtro</strong>
                        <span>Tienes {activeFilterCount} {activeFilterCount === 1 ? 'filtro activo que puede' : 'filtros activos que pueden'} estar limitando.</span>
                    </li>
                )}
                <li className={styles.tip}>
                    <WhatsApp aria-hidden="true"/>
                    <strong>Te lo conseguimos</strong>
                    <span>Escríbenos y lo buscamos con nuestros proveedores.</span>
                </li>
                <li className={styles.tip}>
                    <Truck aria-hidden="true"/>
                    <strong>Envíos a toda Colombia</strong>
                    <span>Y precio de mayorista desde pocas unidades.</span>
                </li>
            </ul>

            <div className={styles.actions}>
                <Button variant="whatsapp" size="large" href={buildWhatsAppLink(askMessage)} isExternal icon={<WhatsApp/>}>Pregúntanos por WhatsApp</Button>
                <Button variant="secondary" size="large" href={hasFilters ? clearFiltersHref : '/catalogo'}>
                    {hasFilters ? 'Quitar los filtros' : 'Ver todo el catálogo'}
                </Button>
            </div>
        </section>
    );
};

export default CatalogEmpty;
