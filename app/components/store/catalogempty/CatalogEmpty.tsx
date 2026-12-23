import {ListFilter, Search, Truck} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import {WhatsApp} from '@/app/components/svg';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import {getStoreSettings} from '@/lib/store-settings';
import styles from './catalogempty.module.css';

interface CatalogEmptyProps
{
    categoryName?:     string;
    searchTerm?:       string;
    activeFilterCount: number;
    clearFiltersHref:  string;
}

// Sin resultados (Figma Estado vacío): nunca un callejón sin salida, siempre una acción para seguir
const describeEmptyTitle = (searchTerm: string | undefined, hasFilters: boolean, categoryName: string | undefined): string =>
{
    if (searchTerm) return `No encontramos “${searchTerm}”${categoryName ? ` en ${categoryName.toLowerCase()}` : ''}`;
    if (hasFilters) return 'No hay productos con estos filtros';
    return `Aún no hay productos${categoryName ? ` en ${categoryName.toLowerCase()}` : ''}`;
};

const describeEmptyText = (searchTerm: string | undefined, hasFilters: boolean): string =>
{
    if (searchTerm) return 'Prueba con otra palabra, la referencia o la medida. Si no lo tenemos en stock, lo conseguimos con nuestros proveedores.';
    if (hasFilters) return 'Prueba quitando algún filtro o escríbenos: si no lo tenemos en stock, lo conseguimos con nuestros proveedores.';
    return 'Estamos cargando el catálogo. Escríbenos y te ayudamos a encontrar lo que necesitas.';
};

const buildAskMessage = (searchTerm: string | undefined, categoryName: string | undefined): string =>
{
    if (searchTerm)   return `Hola, busco "${searchTerm}" y no lo encuentro en la tienda.`;
    if (categoryName) return `Hola, busco un producto de ${categoryName.toLowerCase()} que no encuentro en la tienda.`;
    return 'Hola, busco un producto que no encuentro en la tienda.';
};

const CatalogEmpty = async ({categoryName, searchTerm, activeFilterCount, clearFiltersHref}: CatalogEmptyProps) =>
{
    const {whatsapp} = await getStoreSettings();
    const hasFilters = activeFilterCount > 0;
    const askMessage = buildAskMessage(searchTerm, categoryName);

    return (
        <section className={styles.empty} aria-labelledby="empty-title">
            <span className={styles.icon} aria-hidden="true"><Search/></span>
            <h2 id="empty-title" className={styles.title}>{describeEmptyTitle(searchTerm, hasFilters, categoryName)}</h2>
            <p className={styles.text}>{describeEmptyText(searchTerm, hasFilters)}</p>

            <ul className={styles.tips}>
                {searchTerm && !hasFilters && (
                    <li className={styles.tip}>
                        <Search aria-hidden="true"/>
                        <strong>Busca por referencia</strong>
                        <span>El código del repuesto o la medida, como 205/55 R16, suelen dar con él.</span>
                    </li>
                )}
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
                <Button variant="whatsapp" size="large" href={buildWhatsAppLink(whatsapp.number, askMessage)} isExternal icon={<WhatsApp/>}>Pregúntanos por WhatsApp</Button>
                <Button variant="secondary" size="large" href={hasFilters ? clearFiltersHref : '/catalogo'}>
                    {hasFilters ? 'Quitar los filtros' : 'Ver todo el catálogo'}
                </Button>
            </div>
        </section>
    );
};

export default CatalogEmpty;
