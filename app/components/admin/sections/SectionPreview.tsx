'use client';

import {useState} from 'react';
import ProductMini from '@/app/components/product/productmini/ProductMini';
import SegmentedTabs from '@/app/components/ui/segmentedtabs/SegmentedTabs';
import {SECTION_TYPE_LABELS, SectionType} from '@/app/interfaces/enums';
import type {ProductCard} from '@/app/interfaces/interfaces';
import {parseSizeList} from '@/lib/admin-sections.util';
import {usesProducts, type SectionForm} from '@/lib/admin-section-form.util';
import styles from './sectionpreview.module.css';

type PreviewDevice = 'desktop' | 'mobile';

const DEVICE_TABS: {value: PreviewDevice; label: string}[] = [
    {value: 'desktop', label: 'Desktop'},
    {value: 'mobile',  label: 'Móvil'},
];

interface SectionPreviewProps
{
    form:     SectionForm;
    products: ProductCard[];   // los elegidos a mano o los que hoy trae la regla
}

// Boceto de cómo se verá el bloque: no es la tienda exacta, pero muestra título, productos y botón
const SectionPreview = ({form, products}: SectionPreviewProps) =>
{
    const [device, setDevice] = useState<PreviewDevice>('desktop');
    const title    = form.title.trim() || 'Título de la sección';
    const subtitle = form.subtitle.trim();

    const renderBody = () =>
    {
        if (form.type === SectionType.BANNER)
        {
            return (
                <div className={styles.banner}>
                    {form.badge.trim() && <span className={styles.badge}>{form.badge.trim()}</span>}
                    {form.primaryLabel.trim() && <span className={styles.bannerButton}>{form.primaryLabel.trim()}</span>}
                    {form.secondaryLabel.trim() && <span className={styles.bannerLink}>{form.secondaryLabel.trim()}</span>}
                </div>
            );
        }

        if (form.type === SectionType.SHOP_BY_SIZE)
        {
            const sizes = parseSizeList(form.sizes);
            return (
                <ul className={styles.sizes}>
                    {sizes.length === 0 && <li className={styles.empty}>Escribe las medidas en el formulario.</li>}
                    {sizes.map(size => <li key={size} className={styles.size}>{size}</li>)}
                </ul>
            );
        }

        if (!usesProducts(form.type)) return null;
        if (products.length === 0) return <p className={styles.empty}>Sin productos todavía: en la tienda esta sección no se muestra.</p>;

        return (
            <ul className={styles.rail} inert>
                {products.slice(0, 6).map(product => <li key={product.id} className={styles.railItem}><ProductMini product={product}/></li>)}
            </ul>
        );
    };

    return (
        <div className={styles.preview}>
            <div className={styles.head}>
                <h2 className={styles.heading}>Vista previa</h2>
                <SegmentedTabs tabs={DEVICE_TABS} value={device} onChange={setDevice} label="Tamaño de la vista previa"/>
            </div>

            <div className={styles.frame} data-device={device} aria-label={`Vista previa en ${device === 'desktop' ? 'computador' : 'celular'}`}>
                <div className={styles.top}>
                    <p className={styles.overline}>{SECTION_TYPE_LABELS[form.type]}</p>
                    <p className={styles.title}>{title}</p>
                    {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                </div>
                {renderBody()}
                {form.linkLabel.trim() && <p className={styles.foot}>{form.linkLabel.trim()} →</p>}
            </div>
        </div>
    );
};

export default SectionPreview;
