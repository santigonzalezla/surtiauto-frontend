'use client';

import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {type FormEvent, useEffect, useOptimistic, useState, useTransition} from 'react';
import {ListFilter, X} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import type {ProductFacets} from '@/app/interfaces/interfaces';
import {buildCatalogHref, buildListingPath, type CatalogState, countActiveFilters, EMPTY_CATALOG_STATE, toggleListValue, withFilterChange} from '@/lib/catalog-query.util';
import {formatCOP} from '@/lib/format';
import styles from './catalogfilters.module.css';

interface CatalogFiltersProps
{
    basePath:      string;
    categorySlug?: string;
    state:         CatalogState;
    facets:        ProductFacets | null;
    resultCount:   number;
}

const PANEL_ID = 'catalog-filters';

// "200.000" o "$ 200.000" → 200000; vacío o inválido → undefined
const parsePriceInput = (rawPrice: FormDataEntryValue | null): number | undefined =>
{
    const digits = (typeof rawPrice === 'string' ? rawPrice : '').replace(/\D/g, '');
    return digits ? Number(digits) : undefined;
};

// Barra de filtros (Figma Filtros): cada cambio actualiza la URL y el servidor vuelve a pintar resultados.
// En móvil es una hoja que se abre con el botón "Filtros".
const CatalogFilters = ({basePath, categorySlug, state, facets, resultCount}: CatalogFiltersProps) =>
{
    const router                                  = useRouter();
    const [isPending, startTransition]            = useTransition();
    const [optimisticState, setOptimisticState]   = useOptimistic(state);
    const [isSheetOpen, setIsSheetOpen]           = useState(false);
    const activeFilterCount                       = countActiveFilters(optimisticState);

    // Escape cierra la hoja en móvil
    useEffect(() =>
    {
        if (!isSheetOpen) return;
        const handleKeyDown = (keyboardEvent: KeyboardEvent) => { if (keyboardEvent.key === 'Escape') setIsSheetOpen(false); };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isSheetOpen]);

    const applyChanges = (changes: Partial<CatalogState>) =>
    {
        const nextState = withFilterChange(optimisticState, changes);
        startTransition(() =>
        {
            setOptimisticState(nextState);
            router.push(buildCatalogHref(basePath, nextState), {scroll: false});
        });
    };

    const handlePriceSubmit = (formEvent: FormEvent<HTMLFormElement>) =>
    {
        formEvent.preventDefault();
        const formData = new FormData(formEvent.currentTarget);
        applyChanges({minPrice: parsePriceInput(formData.get('min')), maxPrice: parsePriceInput(formData.get('max'))});
    };

    // Cambiar de categoría limpia los atributos (cada categoría tiene los suyos) y conserva la búsqueda
    const buildCategoryHref = (targetSlug: string | undefined) =>
        buildCatalogHref(buildListingPath(targetSlug, optimisticState.searchTerm), withFilterChange(optimisticState, {attributes: {}}));

    // Limpiar filtros no borra lo que la persona buscó
    const clearHref = buildCatalogHref(basePath, {...EMPTY_CATALOG_STATE, searchTerm: optimisticState.searchTerm, sort: optimisticState.sort, view: optimisticState.view});

    return (
        <>
            <button type="button" className={styles.openButton} aria-expanded={isSheetOpen} aria-controls={PANEL_ID} onClick={() => setIsSheetOpen(true)}>
                <ListFilter aria-hidden="true"/>
                Filtros{activeFilterCount > 0 && <span className={styles.openCount}>{activeFilterCount}</span>}
            </button>

            {isSheetOpen && <div className={styles.backdrop} aria-hidden="true" onClick={() => setIsSheetOpen(false)}/>}

            <aside id={PANEL_ID} className={styles.panel} data-open={isSheetOpen} aria-label="Filtros del catálogo" aria-busy={isPending}>
                <div className={styles.header}>
                    <h2 className={styles.title}><ListFilter aria-hidden="true"/> Filtros</h2>
                    <button type="button" className={styles.closeButton} aria-label="Cerrar filtros" onClick={() => setIsSheetOpen(false)}>
                        <X aria-hidden="true"/>
                    </button>
                </div>

                {facets && facets.categories.length > 0 && (
                    <section className={styles.group} aria-labelledby="filter-category">
                        <h3 id="filter-category" className={styles.groupTitle}>Categoría</h3>
                        <ul className={styles.options}>
                            {facets.categories.map(categoryFacet =>
                            {
                                const isSelected = categoryFacet.slug === categorySlug;
                                return (
                                    <li key={categoryFacet.slug}>
                                        <Link href={buildCategoryHref(isSelected ? undefined : categoryFacet.slug)} className={styles.option} scroll={false} aria-current={isSelected ? 'page' : undefined}>
                                            <span className={styles.box} data-checked={isSelected} aria-hidden="true"/>
                                            <span className={styles.optionLabel}>{categoryFacet.name}</span>
                                            <span className={styles.count}>{categoryFacet.count}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                )}

                {facets?.attributes.filter(attributeFacet => attributeFacet.options.length > 0).map(attributeFacet => (
                    <section key={attributeFacet.key} className={styles.group} aria-labelledby={`filter-${attributeFacet.key}`}>
                        <h3 id={`filter-${attributeFacet.key}`} className={styles.groupTitle}>
                            {attributeFacet.name}{attributeFacet.unit && <span className={styles.unit}> ({attributeFacet.unit})</span>}
                        </h3>
                        <div className={styles.chips}>
                            {attributeFacet.options.map(facetOption =>
                            {
                                const isSelected = optimisticState.attributes[attributeFacet.key] === facetOption.value;
                                const {[attributeFacet.key]: _removedValue, ...otherAttributes} = optimisticState.attributes;
                                return (
                                    <button
                                        key={facetOption.value}
                                        type="button"
                                        className={styles.chip}
                                        aria-pressed={isSelected}
                                        onClick={() => applyChanges({attributes: isSelected ? otherAttributes : {...otherAttributes, [attributeFacet.key]: facetOption.value}})}
                                    >
                                        {facetOption.value}
                                        <span className={styles.chipCount}>{facetOption.count}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                ))}

                {facets && facets.brands.length > 0 && (
                    <fieldset className={styles.group}>
                        <legend className={styles.groupTitle}>Marca</legend>
                        {facets.brands.map(brandFacet => (
                            <label key={brandFacet.value} className={styles.option}>
                                <input
                                    type="checkbox"
                                    className={styles.checkbox}
                                    checked={optimisticState.brands.includes(brandFacet.value)}
                                    onChange={() => applyChanges({brands: toggleListValue(optimisticState.brands, brandFacet.value)})}
                                />
                                <span className={styles.optionLabel}>{brandFacet.value}</span>
                                <span className={styles.count}>{brandFacet.count}</span>
                            </label>
                        ))}
                    </fieldset>
                )}

                <form className={styles.group} onSubmit={handlePriceSubmit} key={`${state.minPrice}-${state.maxPrice}`}>
                    <h3 className={styles.groupTitle}>Precio por unidad</h3>
                    <div className={styles.priceInputs}>
                        <label className={styles.priceField}>
                            <span className="visually-hidden">Precio mínimo</span>
                            <input name="min" inputMode="numeric" className={styles.priceInput} defaultValue={state.minPrice ?? ''} placeholder={facets?.priceRange ? formatCOP(facets.priceRange.min) : 'Mínimo'}/>
                        </label>
                        <label className={styles.priceField}>
                            <span className="visually-hidden">Precio máximo</span>
                            <input name="max" inputMode="numeric" className={styles.priceInput} defaultValue={state.maxPrice ?? ''} placeholder={facets?.priceRange ? formatCOP(facets.priceRange.max) : 'Máximo'}/>
                        </label>
                    </div>
                    <button type="submit" className={styles.applyPrice}>Aplicar precio</button>
                </form>

                <fieldset className={styles.group}>
                    <legend className={styles.groupTitle}>Disponibilidad</legend>
                    <label className={styles.option}>
                        <input type="checkbox" className={styles.checkbox} checked={optimisticState.isInStockOnly} onChange={() => applyChanges({isInStockOnly: !optimisticState.isInStockOnly})}/>
                        <span className={styles.optionLabel}>Con stock</span>
                        {facets && <span className={styles.count}>{facets.inStockCount}</span>}
                    </label>
                </fieldset>

                <label className={styles.toggleRow}>
                    <span className={styles.toggleLabel}>Solo con precio por volumen</span>
                    <input
                        type="checkbox"
                        role="switch"
                        aria-checked={optimisticState.isVolumeOnly}
                        className={styles.switch}
                        checked={optimisticState.isVolumeOnly}
                        onChange={() => applyChanges({isVolumeOnly: !optimisticState.isVolumeOnly})}
                    />
                </label>

                <div className={styles.sheetActions}>
                    {activeFilterCount > 0 && <Link href={clearHref} className={styles.clearLink} scroll={false}>Limpiar filtros</Link>}
                    <Button variant="dark" isFullWidth onClick={() => setIsSheetOpen(false)}>
                        {isPending ? 'Actualizando...' : `Ver ${resultCount} ${resultCount === 1 ? 'producto' : 'productos'}`}
                    </Button>
                </div>
            </aside>
        </>
    );
};

export default CatalogFilters;
