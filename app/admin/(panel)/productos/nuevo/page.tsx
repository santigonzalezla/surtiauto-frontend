import type {Metadata} from 'next';
import ProductEditor from '@/app/components/admin/products/ProductEditor';

export const metadata: Metadata = {title: 'Nuevo producto'};

export default function NewProductPage()
{
    return <ProductEditor productId={null}/>;
}
