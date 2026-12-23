'use client';

import {useEffect, useState, type FormEvent} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {RotateCcw, Trash2} from 'lucide-react';
import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import StatusPill from '@/app/components/admin/statuspill/StatusPill';
import ProductCard from '@/app/components/product/productcard/ProductCard';
import Button from '@/app/components/ui/button/Button';
import ConfirmModal from '@/app/components/ui/confirmmodal/ConfirmModal';
import SelectField from '@/app/components/ui/selectfield/SelectField';
import TextField from '@/app/components/ui/textfield/TextField';
import Toggle from '@/app/components/ui/toggle/Toggle';
import AttributeFields from './AttributeFields';
import FaqEditor from './FaqEditor';
import FitmentEditor from './FitmentEditor';
import ImageManager from './ImageManager';
import PriceTierEditor from './PriceTierEditor';
import {ProductStatus, UserRole} from '@/app/interfaces/enums';
import {toFieldErrors} from '@/app/interfaces/api-error';
import {useAuth} from '@/context/AuthContext';
import {useConfirm} from '@/hooks/useConfirm';
import {useFetch} from '@/hooks/useFetch';
import {notify} from '@/lib/notify';
import {formatTimeAgo} from '@/lib/admin-format.util';
import {productStatusPill} from '@/lib/admin-products.util';
import {
    buildProductForm, buildProductPayload, formatThousands, keepDigits, validateProductForm, type ProductForm, type ProductFormErrors,
} from '@/lib/admin-product-form.util';
import type {Category, CategoryAttribute, ProductCard as ProductCardData, ProductDetail, ProductImage} from '@/app/interfaces/interfaces';
import styles from './producteditor.module.css';

interface ProductEditorFormProps
{
    product:    ProductDetail | null;   // null = nuevo
    categories: Category[];
}

// Tarjeta de la tienda armada con lo que hay escrito, para ver el resultado antes de guardar
const buildPreviewCard = (form: ProductForm, images: ProductImage[], categories: Category[], product: ProductDetail | null): ProductCardData => ({
    id:               product?.id ?? 'nuevo',
    slug:             product?.slug ?? 'vista-previa',
    name:             form.name || 'Nombre del producto',
    sku:              form.sku.toUpperCase() || 'SKU',
    brand:            form.brand || 'Marca',
    shortDescription: form.shortDescription || 'El resumen aparece aquí.',
    basePrice:        Number(form.basePrice) || 0,
    compareAtPrice:   Number(form.compareAtPrice) || null,
    stock:            Number(form.stock) || 0,
    isInStock:        Number(form.stock) > 0,
    priceTiers:       form.tiers.filter(tier => Number(tier.minQuantity) > 1 && Number(tier.unitPrice) > 0)
        .map(tier => ({minQuantity: Number(tier.minQuantity), unitPrice: Number(tier.unitPrice)})),
    mainImage:        images[0] ?? null,
    category:         {slug: '', name: categories.find(category => category.id === form.categoryId)?.name ?? 'Categoría'},
});

// Crear o editar un producto (Admin · Editar producto del Figma). Las fotos se guardan al momento;
// el resto, con "Guardar cambios".
const ProductEditorForm = ({product: initialProduct, categories}: ProductEditorFormProps) =>
{
    const router  = useRouter();
    const {user}  = useAuth();
    const [product, setProduct] = useState(initialProduct);
    const [form,    setForm]    = useState<ProductForm>(() => buildProductForm(initialProduct, categories[0]?.id ?? ''));
    const [images,  setImages]  = useState<ProductImage[]>(initialProduct?.images ?? []);
    const [errors,  setErrors]  = useState<ProductFormErrors>({});
    const isNew   = product === null;
    const isAdmin = user?.role === UserRole.ADMIN;
    const isInTrash = Boolean(product?.deletedAt);

    const {data: attributes, execute: loadAttributes} = useFetch<CategoryAttribute[]>(`category/${form.categoryId}/attribute`, {immediate: false});
    const {execute: saveProduct, isLoading: isSaving, error: saveError} = useFetch<ProductDetail>('admin/product', {method: isNew ? 'POST' : 'PATCH', immediate: false});
    const {execute: trashProduct}   = useFetch<{message: string}>('admin/product', {method: 'DELETE', immediate: false});
    const {execute: restoreProduct} = useFetch<ProductDetail>('admin/product', {method: 'POST', immediate: false});
    const {confirm, confirmState, handleConfirm, handleCancel} = useConfirm();

    // Los atributos dependen de la categoría elegida
    useEffect(() => { if (form.categoryId) void loadAttributes(); }, [form.categoryId, loadAttributes]);

    const categoryAttributes = attributes ?? [];
    const updateForm = <Key extends keyof ProductForm>(key: Key, value: ProductForm[Key]) =>
        setForm(currentForm => ({...currentForm, [key]: value}));

    const serverErrors = saveError?.code === 'VAL_001' ? toFieldErrors(saveError) : {};
    const fieldError   = (field: string) => errors[field] ?? serverErrors[field];
    const savedStatus  = product ? productStatusPill(product) : {label: 'Sin guardar', tone: 'light' as const};
    const categoryOptions = categories.map(category => ({value: category.id, label: category.name}));

    const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) =>
    {
        submitEvent.preventDefault();
        const formErrors = validateProductForm(form, categoryAttributes, images.length);
        setErrors(formErrors);
        if (Object.keys(formErrors).length > 0) return notify.error('Revisa los campos marcados', Object.values(formErrors)[0]);

        const savedProduct = await saveProduct({body: buildProductPayload(form, categoryAttributes)}, isNew ? 'admin/product' : `admin/product/${product.id}`);
        if (!savedProduct) return;

        if (isNew)
        {
            notify.success('Producto creado', 'Ahora sube las fotos. Para publicarlo necesita al menos una.');
            return router.replace(`/admin/productos/${savedProduct.id}`);
        }
        setProduct(savedProduct);
        notify.success('Cambios guardados', savedProduct.status === ProductStatus.PUBLISHED ? 'La tienda se actualiza en unos segundos.' : undefined);
    };

    const handleTrash = async () =>
    {
        if (!product) return;
        const isConfirmed = await confirm({
            title:        `¿Enviar “${product.name}” a la papelera?`,
            message:      'Deja de verse en la tienda. Puedes restaurarlo desde Productos › Estado: papelera.',
            confirmLabel: 'Enviar a la papelera',
            cancelLabel:  'Volver',
            isDanger:     true,
        });
        if (!isConfirmed) return;
        if (!await trashProduct({}, `admin/product/${product.id}`)) return notify.error('No pudimos enviarlo a la papelera');
        notify.success('Producto en la papelera');
        router.push('/admin/productos');
    };

    const handleRestore = async () =>
    {
        if (!product) return;
        const restoredProduct = await restoreProduct({}, `admin/product/${product.id}/restore`);
        if (!restoredProduct) return notify.error('No pudimos restaurarlo');
        setProduct(restoredProduct);
        notify.success('Producto restaurado', 'Quedó como borrador: revísalo antes de publicarlo.');
    };

    return (
        <form className={styles.page} onSubmit={handleSubmit} noValidate>
            <header className={styles.header}>
                <div className={styles.titleBlock}>
                    <p className={styles.breadcrumb}><Link href="/admin/productos">Productos</Link> <span aria-hidden="true">/</span> <span>{isNew ? 'Nuevo' : 'Editar'}</span></p>
                    <h1 className={styles.title}>{isNew ? 'Nuevo producto' : product.name}</h1>
                </div>
                <div className={styles.actions}>
                    {product && <p className={styles.savedAt}>Guardado hace {formatTimeAgo(product.updatedAt)}</p>}
                    {product?.status === ProductStatus.PUBLISHED && !isInTrash && <Button href={`/producto/${product.slug}`} variant="secondary" isExternal>Ver en tienda</Button>}
                    {isNew && <Button href="/admin/productos" variant="secondary">Cancelar</Button>}
                    <Button type="submit" variant="dark" isDisabled={isSaving || isInTrash}>{isSaving ? 'Guardando…' : isNew ? 'Crear producto' : 'Guardar cambios'}</Button>
                </div>
            </header>

            {isInTrash && (
                <div className={styles.trashNotice}>
                    <p>Este producto está en la papelera: no se ve en la tienda y no se puede editar.</p>
                    {isAdmin && <Button variant="secondary" icon={<RotateCcw/>} onClick={handleRestore}>Restaurar</Button>}
                </div>
            )}
            {saveError && saveError.code !== 'VAL_001' && <p className={styles.alert} role="alert">{saveError.message}</p>}

            <div className={styles.content}>
                <div className={styles.column}>
                    <PanelCard title="Información">
                        <div className={styles.row}>
                            <TextField label="Nombre" value={form.name} onChange={event => updateForm('name', event.target.value)} maxLength={140} error={fieldError('name')} hint="Va en el título de la página y en Google"/>
                            <TextField label="Marca" value={form.brand} onChange={event => updateForm('brand', event.target.value)} maxLength={60} error={fieldError('brand')}/>
                        </div>
                        <div className={styles.rowThree}>
                            <TextField label="SKU" value={form.sku} onChange={event => updateForm('sku', event.target.value.toUpperCase())} maxLength={40} isMono error={fieldError('sku')}/>
                            <SelectField label="Categoría" value={form.categoryId} onChange={event => updateForm('categoryId', event.target.value)} options={categoryOptions} error={fieldError('categoryId')}/>
                            <TextField label="Stock" inputMode="numeric" value={form.stock} onChange={event => updateForm('stock', keepDigits(event.target.value).slice(0, 7))} suffix="u" error={fieldError('stock')} hint="Baja al marcar pedidos como atendidos"/>
                        </div>
                        <div className={styles.rowThree}>
                            <TextField label="Referencia del fabricante" value={form.reference} onChange={event => updateForm('reference', event.target.value)} maxLength={60} isMono hint="Opcional"/>
                            <TextField label="Código de barras" inputMode="numeric" value={form.gtin} onChange={event => updateForm('gtin', keepDigits(event.target.value).slice(0, 14))} isMono error={fieldError('gtin')} hint="Opcional · GTIN/EAN"/>
                            <TextField label="Precio antes (tachado)" inputMode="numeric" prefix="$" value={formatThousands(form.compareAtPrice)} onChange={event => updateForm('compareAtPrice', keepDigits(event.target.value))} error={fieldError('compareAtPrice')} hint="Opcional · mayor que el precio base"/>
                        </div>
                        <TextField label="Resumen" isMultiline rows={2} value={form.shortDescription} onChange={event => updateForm('shortDescription', event.target.value)} maxLength={300} error={fieldError('shortDescription')} hint={`1 o 2 frases para la tarjeta y Google · ${form.shortDescription.trim().length}/300`}/>
                        <TextField label="Descripción" isMultiline rows={5} value={form.description} onChange={event => updateForm('description', event.target.value)} maxLength={20_000} hint="Opcional · admite negrita, listas y enlaces en HTML básico"/>
                    </PanelCard>

                    {product ? (
                        <PanelCard title="Imágenes" action={<p className={styles.cardHint}>Arrastra para ordenar · la primera es la portada</p>}>
                            <ImageManager productId={product.id} productName={form.name} images={images} onChange={setImages} error={errors.images}/>
                        </PanelCard>
                    ) : (
                        <PanelCard title="Imágenes">
                            <p className={styles.cardHint}>Crea el producto para subir las fotos. Se guarda como borrador hasta que lo publiques.</p>
                        </PanelCard>
                    )}

                    <PanelCard className={styles.tiersCard} title="Escalas de precio por cantidad" subtitle="El precio unitario se aplica según la cantidad de este producto en el carrito.">
                        <PriceTierEditor
                            basePrice={form.basePrice}
                            tiers={form.tiers}
                            errors={{...errors, basePrice: fieldError('basePrice')}}
                            onBasePriceChange={basePrice => updateForm('basePrice', basePrice)}
                            onTiersChange={tiers => updateForm('tiers', tiers)}
                        />
                    </PanelCard>

                    <PanelCard title="Ficha técnica" subtitle="Atributos de la categoría. Los marcados con * son obligatorios para publicar y alimentan los filtros de la tienda.">
                        <AttributeFields attributes={categoryAttributes} values={form.attributeValues} errors={errors} onChange={(attributeId, value) => updateForm('attributeValues', {...form.attributeValues, [attributeId]: value})}/>
                    </PanelCard>

                    <PanelCard title="Vehículos compatibles" subtitle="Arman la tabla de compatibilidad de la ficha y el filtro por vehículo.">
                        <FitmentEditor fitments={form.fitments} errors={errors} onChange={fitments => updateForm('fitments', fitments)}/>
                    </PanelCard>

                    <PanelCard title="Preguntas frecuentes">
                        <FaqEditor faqs={form.faqs} errors={errors} onChange={faqs => updateForm('faqs', faqs)}/>
                    </PanelCard>
                </div>

                <aside className={styles.aside}>
                    <PanelCard title="Estado" action={<StatusPill {...savedStatus}/>}>
                        <Toggle
                            label="Visible en la tienda"
                            description={form.status === ProductStatus.PUBLISHED ? 'Se publica al guardar' : 'Queda como borrador'}
                            isOn={form.status === ProductStatus.PUBLISHED}
                            onChange={isOn => updateForm('status', isOn ? ProductStatus.PUBLISHED : ProductStatus.DRAFT)}
                            isDisabled={isInTrash}
                        />
                        <Toggle
                            label="Destacar en la tienda"
                            description="Aparece primero en el catálogo y en las secciones de destacados"
                            isOn={form.isFeatured}
                            onChange={isOn => updateForm('isFeatured', isOn)}
                            isDisabled={isInTrash}
                        />
                        {product && isAdmin && !isInTrash && (
                            <button type="button" className={styles.trash} onClick={handleTrash}><Trash2 aria-hidden="true"/> Enviar a la papelera</button>
                        )}
                    </PanelCard>

                    <PanelCard className={styles.previewCard} title="Vista previa en vivo" action={<p className={styles.cardHint}>Tarjeta</p>}>
                        <div className={styles.preview} inert>
                            <ProductCard product={buildPreviewCard(form, images, categories, product)}/>
                        </div>
                    </PanelCard>
                </aside>
            </div>

            <ConfirmModal confirmState={confirmState} onConfirm={handleConfirm} onCancel={handleCancel}/>
        </form>
    );
};

export default ProductEditorForm;
