'use client';

import {useRouter} from 'next/navigation';
import {useTransition} from 'react';
import {ChevronDown} from 'lucide-react';
import {buildCatalogHref, type CatalogSort, type CatalogState, SORT_OPTIONS} from '@/lib/catalog-query.util';
import styles from './sortselect.module.css';

interface SortSelectProps
{
    basePath: string;
    state:    CatalogState;
}

// Orden del catálogo: cambia la URL y vuelve a la primera página
const SortSelect = ({basePath, state}: SortSelectProps) =>
{
    const router                       = useRouter();
    const [isPending, startTransition] = useTransition();

    const handleChange = (sort: CatalogSort) =>
        startTransition(() => router.push(buildCatalogHref(basePath, {...state, sort, page: 1}), {scroll: false}));

    return (
        <label className={styles.sort} data-pending={isPending}>
            <span className={styles.prefix}>Ordenar:</span>
            <select className={styles.select} value={state.sort} onChange={changeEvent => handleChange(changeEvent.target.value as CatalogSort)}>
                {SORT_OPTIONS.map(sortOption => <option key={sortOption.value} value={sortOption.value}>{sortOption.label}</option>)}
            </select>
            <ChevronDown className={styles.chevron} aria-hidden="true"/>
        </label>
    );
};

export default SortSelect;
