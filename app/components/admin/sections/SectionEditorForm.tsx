'use client';

import {useEffect, useState, type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {Trash2} from 'lucide-react';
import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import Button from '@/app/components/ui/button/Button';
import ConfirmModal from '@/app/components/ui/confirmmodal/ConfirmModal';
import SegmentedTabs from '@/app/components/ui/segmentedtabs/SegmentedTabs';
import SelectField, {type SelectOption} from '@/app/components/ui/selectfield/SelectField';
import TextField from '@/app/components/ui/textfield/TextField';
import Toggle from '@/app/components/ui/toggle/Toggle';
import {SectionType} from '@/app/interfaces/enums';
import type {Category, Section, SectionRulePreview} from '@/app/interfaces/interfaces';
import {toFieldErrors} from '@/app/interfaces/api-error';
import {useConfirm} from '@/hooks/useConfirm';
import {useDebounce} from '@/hooks/useDebounce';
import {useFetch} from '@/hooks/useFetch';
import {notify} from '@/lib/notify';
import {
    buildRulePreviewQuery, describePosition, RULE_LIMIT_OPTIONS, SECTION_RULE_LABELS, SECTION_RULE_SORT_LABELS,
    type SectionRuleName, type SectionRuleSettings, type SectionRuleSort,
} from '@/lib/admin-sections.util';
import {
    buildSectionForm, buildSectionPayload, changeSectionType, usesProducts, validateSectionForm,
    type ProductSource, type SectionForm, type SectionFormErrors,
} from '@/lib/admin-section-form.util';
import ProductPicker from './ProductPicker';
import SectionPreview from './SectionPreview';
import SectionTypePicker from './SectionTypePicker';
import styles from './sectioneditor.module.css';

const SOURCE_TABS: {value: ProductSource; label: string}[] = [
    {value: 'manual', label: 'Manual'},
    {value: 'auto',   label: 'Automática'},
];

const toOptions = <Value extends string>(labels: Record<Value, string>): SelectOption[] =>
    Object.entries<string>(labels).map(([value, label]) => ({value, label}));

// Destinos de los botones: rutas de la tienda o el chat de ventas (el backend no acepta otros)
const buildLinkOptions = (categories: Category[], currentHref: string): SelectOption[] =>
{
    const options: SelectOption[] = [
        {value: '',                    label: 'Sin botón'},
        {value: '/catalogo',           label: 'Catálogo'},
        {value: '/catalogo?volumen=1', label: 'Catálogo · por volumen'},
        ...categories.map(category => ({value: `/categoria/${category.slug}`, label: `Categoría · ${category.name}`})),
        {value: 'whatsapp',            label: 'WhatsApp de ventas'},
    ];
    const isKnown = options.some(option => option.value === currentHref);
    return isKnown ? options : [...options, {value: currentHref, label: `Otro · ${currentHref}`}];
};

interface SectionEditorFormProps
{
    section:     Section | null;   // null = nueva
    allSections: Section[];
    categories:  Category[];
}

// Editor de una sección (Admin · Editar sección del Figma): tipo, contenido, productos, ajustes del
// tipo y programación, con la vista previa al lado
const SectionEditorForm = ({section, allSections, categories}: SectionEditorFormProps) =>
{
    const router  = useRouter();
    const isNew   = section === null;
    const [form,   setForm]   = useState<SectionForm>(() => buildSectionForm(section));
    const [errors, setErrors] = useState<SectionFormErrors>({});

    const {execute: saveSection,   isLoading: isSaving, error: saveError} = useFetch<Section>('admin/section', {method: isNew ? 'POST' : 'PATCH', immediate: false});
    const {execute: deleteSection, isLoading: isDeleting} = useFetch<{message: string}>('admin/section', {method: 'DELETE', immediate: false});
    const {data: rulePreview, execute: loadRulePreview}   = useFetch<SectionRulePreview>('admin/section/rule-preview', {immediate: false});
    const {confirm, confirmState, handleConfirm, handleCancel} = useConfirm();

    const updateForm = <Key extends keyof SectionForm>(key: Key, value: SectionForm[Key]) =>
        setForm(currentForm => ({...currentForm, [key]: value}));

    const updateRule = <Key extends keyof SectionRuleSettings>(key: Key, value: SectionRuleSettings[Key]) =>
        setForm(currentForm => ({...currentForm, rule: {...currentForm.rule, [key]: value}}));

    // La regla se consulta un momento después del último cambio
    const isAuto      = usesProducts(form.type) && form.source === 'auto';
    const ruleQuery   = useDebounce(isAuto ? buildRulePreviewQuery(form.rule) : '', 300);
    useEffect(() => { if (ruleQuery) void loadRulePreview({}, `admin/section/rule-preview?${ruleQuery}`); }, [ruleQuery, loadRulePreview]);

    // Los errores de validación del backend (VAL_001) se pintan en su campo; los demás, arriba
    const serverErrors    = saveError?.code === 'VAL_001' ? toFieldErrors(saveError) : {};
    const fieldErrors     = {title: errors.title ?? serverErrors.title, endsAt: errors.endsAt ?? serverErrors.endsAt};
    const previewProducts = isAuto ? rulePreview?.products ?? [] : form.products;
    const position        = section ? describePosition(allSections, section.id) : `${allSections.length + 1} de ${allSections.length + 1} · al final de la home`;
    const categoryOptions = [{value: '', label: 'Todas las categorías'}, ...categories.map(category => ({value: category.id, label: category.name}))];

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) =>
    {
        event.preventDefault();
        const formErrors = validateSectionForm(form);
        setErrors(formErrors);
        if (Object.keys(formErrors).length > 0) return notify.error('Revisa los campos marcados');

        const payload      = buildSectionPayload(form, section?.settings ?? null);
        const savedSection = await saveSection({body: payload}, isNew ? 'admin/section' : `admin/section/${section.id}`);
        if (savedSection)
        {
            notify.success(isNew ? 'Sección creada' : 'Sección guardada', 'La home se actualiza en unos segundos.');
            return router.push('/admin/secciones');
        }
    };

    const handleDelete = async () =>
    {
        if (!section) return;
        const isConfirmed = await confirm({
            title:        `¿Eliminar “${section.title}”?`,
            message:      'Deja de verse en la home. Si solo quieres esconderla un tiempo, mejor apágala con el interruptor de visible.',
            confirmLabel: 'Eliminar sección',
            isDanger:     true,
        });
        if (!isConfirmed) return;

        const result = await deleteSection({}, `admin/section/${section.id}`);
        if (!result) return notify.error('No pudimos eliminar la sección', 'Intenta de nuevo en unos segundos.');
        notify.success('Sección eliminada');
        router.push('/admin/secciones');
    };


    return (
        <form className={styles.page} onSubmit={handleSubmit} noValidate>
            <PageHeader
                title={isNew ? 'Nueva sección' : section.title}
                subtitle={isNew ? 'Secciones / Nueva' : 'Secciones / Editar'}
                actions={(
                    <>
                        <Toggle isOn={form.isActive} onChange={isOn => updateForm('isActive', isOn)} label="Visible"/>
                        <Button href="/admin/secciones" variant="secondary">Cancelar</Button>
                        <Button type="submit" isDisabled={isSaving}>{isSaving ? 'Guardando…' : 'Guardar sección'}</Button>
                    </>
                )}
            />

            {saveError && saveError.code !== 'VAL_001' && <p className={styles.alert} role="alert">{saveError.message}</p>}

            <div className={styles.content}>
                <div className={styles.column}>
                    <PanelCard title="Tipo de sección" subtitle="Cada tipo trae su propio diseño en la tienda. Cambiar el tipo conserva el título y los productos.">
                        <SectionTypePicker value={form.type} onChange={sectionType => setForm(currentForm => changeSectionType(currentForm, sectionType))}/>
                    </PanelCard>

                    <PanelCard title="Contenido">
                        <TextField label="Título" value={form.title} onChange={event => updateForm('title', event.target.value)} maxLength={80} error={fieldErrors.title} required/>
                        <TextField label="Subtítulo" value={form.subtitle} onChange={event => updateForm('subtitle', event.target.value)} maxLength={160} hint="Opcional · máx. 160 caracteres"/>
                        {form.type !== SectionType.BANNER && (
                            <div className={styles.row}>
                                <TextField label="Texto del botón" value={form.linkLabel} onChange={event => updateForm('linkLabel', event.target.value)} maxLength={40} placeholder="Ver todo" error={errors.link}/>
                                <SelectField label="Lleva a" value={form.linkHref} onChange={event => updateForm('linkHref', event.target.value)} options={buildLinkOptions(categories, form.linkHref)}/>
                            </div>
                        )}
                    </PanelCard>

                    {usesProducts(form.type) && (
                        <PanelCard title="Productos" subtitle="Elige si los escoges a mano o si la sección se llena sola con una regla.">
                            <SegmentedTabs tabs={SOURCE_TABS} value={form.source} onChange={source => updateForm('source', source)} label="Origen de los productos"/>

                            {form.source === 'manual'
                                ? <ProductPicker products={form.products} onChange={products => updateForm('products', products)} error={errors.products}/>
                                : (
                                    <>
                                        <div className={styles.row}>
                                            <SelectField label="Regla" value={form.rule.rule} onChange={event => updateRule('rule', event.target.value as SectionRuleName)} options={toOptions(SECTION_RULE_LABELS)}/>
                                            <SelectField label="Categoría" value={form.rule.categoryId} onChange={event => updateRule('categoryId', event.target.value)} options={categoryOptions}/>
                                        </div>
                                        <div className={styles.row}>
                                            <SelectField label="Ordenar por" value={form.rule.sort} onChange={event => updateRule('sort', event.target.value as SectionRuleSort)} options={toOptions(SECTION_RULE_SORT_LABELS)}/>
                                            <SelectField
                                                label="Cantidad a mostrar"
                                                value={String(form.rule.limit)}
                                                onChange={event => updateRule('limit', Number(event.target.value))}
                                                options={RULE_LIMIT_OPTIONS.map(limit => ({value: String(limit), label: `${limit} productos`}))}
                                            />
                                        </div>
                                        {form.rule.rule === 'low_stock' && (
                                            <TextField
                                                label="Umbral de stock"
                                                type="number"
                                                min={1}
                                                max={50}
                                                value={form.rule.stockThreshold}
                                                onChange={event => updateRule('stockThreshold', Math.min(50, Math.max(1, Number(event.target.value) || 1)))}
                                                suffix="unidades o menos"
                                                hint="Entran los productos con stock entre 1 y este número."
                                            />
                                        )}
                                        <p className={styles.result} aria-live="polite">
                                            <span className={styles.dot} aria-hidden="true"/>
                                            {rulePreview
                                                ? `${rulePreview.total} ${rulePreview.total === 1 ? 'producto cumple' : 'productos cumplen'} la regla hoy. La sección se actualiza sola cuando cambian precios o stock.`
                                                : 'Consultando cuántos productos cumplen la regla…'}
                                        </p>
                                    </>
                                )}
                        </PanelCard>
                    )}

                    {form.type === SectionType.FLASH_SALE && (
                        <PanelCard title="Oferta relámpago">
                            <TextField
                                label="Máximo por pedido"
                                type="number"
                                min={1}
                                value={form.maxPerOrder}
                                onChange={event => updateForm('maxPerOrder', event.target.value)}
                                suffix="unidades"
                                hint="Opcional · se muestra junto a la oferta."
                            />
                        </PanelCard>
                    )}

                    {form.type === SectionType.SHOP_BY_SIZE && (
                        <PanelCard title="Medidas" subtitle="Cada medida abre el catálogo filtrado por ancho, perfil y rin.">
                            <TextField
                                label="Medidas de llanta"
                                isMultiline
                                rows={4}
                                value={form.sizes}
                                onChange={event => updateForm('sizes', event.target.value)}
                                hint="Una por línea o separadas por coma, por ejemplo 205/55 R16."
                                error={errors.sizes}
                                isMono
                            />
                            <SelectField
                                label="Categoría que filtra"
                                value={form.categorySlug}
                                onChange={event => updateForm('categorySlug', event.target.value)}
                                options={[{value: '', label: 'Llantas (por defecto)'}, ...categories.map(category => ({value: category.slug, label: category.name}))]}
                            />
                        </PanelCard>
                    )}

                    {form.type === SectionType.BANNER && (
                        <PanelCard title="Banner" subtitle="Imagen, etiqueta y hasta dos botones.">
                            <TextField
                                label="Imagen"
                                value={form.imageUrl}
                                onChange={event => updateForm('imageUrl', event.target.value)}
                                placeholder="https://… o /img/…"
                                hint="Dirección de la imagen. Sin imagen, el banner usa la foto del primer producto."
                            />
                            <TextField label="Etiqueta" value={form.badge} onChange={event => updateForm('badge', event.target.value)} maxLength={40} placeholder="20 – 31 dic"/>
                            <div className={styles.row}>
                                <TextField label="Botón principal" value={form.primaryLabel} onChange={event => updateForm('primaryLabel', event.target.value)} maxLength={40}/>
                                <SelectField label="Lleva a" value={form.primaryHref} onChange={event => updateForm('primaryHref', event.target.value)} options={buildLinkOptions(categories, form.primaryHref)}/>
                            </div>
                            <div className={styles.row}>
                                <TextField label="Botón secundario" value={form.secondaryLabel} onChange={event => updateForm('secondaryLabel', event.target.value)} maxLength={40}/>
                                <SelectField label="Lleva a" value={form.secondaryHref} onChange={event => updateForm('secondaryHref', event.target.value)} options={buildLinkOptions(categories, form.secondaryHref)}/>
                            </div>
                        </PanelCard>
                    )}

                    <PanelCard title="Programación" subtitle="Sin fechas, la sección queda siempre visible mientras esté activa. Hora de Colombia.">
                        <div className={styles.row}>
                            <TextField label="Desde" type="datetime-local" value={form.startsAt} onChange={event => updateForm('startsAt', event.target.value)} hint="Opcional"/>
                            <TextField
                                label="Hasta"
                                type="datetime-local"
                                value={form.endsAt}
                                onChange={event => updateForm('endsAt', event.target.value)}
                                hint={form.type === SectionType.FLASH_SALE ? 'Obligatoria: de aquí sale la cuenta regresiva' : 'Opcional'}
                                error={fieldErrors.endsAt}
                            />
                        </div>
                    </PanelCard>

                    {!isNew && (
                        <div className={styles.danger}>
                            <Button variant="secondary" icon={<Trash2/>} onClick={() => void handleDelete()} isDisabled={isDeleting}>Eliminar sección</Button>
                        </div>
                    )}
                </div>

                <aside className={styles.aside}>
                    <PanelCard as="div" className={styles.previewCard}>
                        <SectionPreview form={form} products={previewProducts}/>
                        {position && (
                            <div className={styles.position}>
                                <p className={styles.positionTitle}>Posición en la home</p>
                                <p>{position}. Cámbiala arrastrando en la lista de Secciones.</p>
                            </div>
                        )}
                        <div className={styles.note}>
                            <p className={styles.noteTitle}>Campos según el tipo</p>
                            <ul>
                                <li>Oferta relámpago: fecha de fin obligatoria y cuenta regresiva.</li>
                                <li>Kits y combos: cada kit es un producto con su precio de paquete.</li>
                                <li>Últimas unidades: en automática, umbral de stock.</li>
                                <li>Compra por medida: medidas que abren el catálogo filtrado.</li>
                                <li>Banner: imagen, etiqueta y botones.</li>
                            </ul>
                        </div>
                    </PanelCard>
                </aside>
            </div>

            <ConfirmModal confirmState={confirmState} onConfirm={handleConfirm} onCancel={handleCancel}/>
        </form>
    );
};

export default SectionEditorForm;
