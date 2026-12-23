import type {Metadata} from 'next';
import ProductEditor from '@/app/components/admin/products/ProductEditor';

export const metadata: Metadata = {title: 'Editar producto'};

export default async function EditProductPage({params}: {params: Promise<{id: string}>})
{
    const {id} = await params;
    return <ProductEditor productId={id}/>;
}
