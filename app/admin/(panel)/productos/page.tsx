import {Suspense} from 'react';
import type {Metadata} from 'next';
import ProductsCatalog from '@/app/components/admin/products/ProductsCatalog';

export const metadata: Metadata = {title: 'Productos'};

// Los filtros se leen de la URL con useSearchParams: necesita un Suspense alrededor
export default function ProductsPage()
{
    return (
        <Suspense>
            <ProductsCatalog/>
        </Suspense>
    );
}
