import type {Metadata} from 'next';
import CategoriesManager from '@/app/components/admin/categories/CategoriesManager';

export const metadata: Metadata = {title: 'Categorías'};

export default function CategoriesPage()
{
    return <CategoriesManager/>;
}
