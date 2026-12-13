import NotFoundView from '@/app/components/store/notfoundview/NotFoundView';

// notFound() dentro de la tienda (ficha o categoría que no existe): el layout de (store) ya pone el marco
export default function StoreNotFound()
{
    return <NotFoundView/>;
}
