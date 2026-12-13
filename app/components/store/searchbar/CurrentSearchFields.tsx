'use client';

import {usePathname, useSearchParams} from 'next/navigation';
import SearchBarFields from './SearchBarFields';
import type {Category} from '@/app/interfaces/interfaces';

// En /buscar o /categoria/x?q=… el buscador muestra lo que la persona buscó
const CurrentSearchFields = ({categories}: {categories: Category[]}) =>
{
    const pathname        = usePathname();
    const searchParams    = useSearchParams();
    const initialTerm     = searchParams.get('q') ?? '';
    const initialCategory = initialTerm ? (pathname.match(/^\/categoria\/([^/]+)/)?.[1] ?? '') : '';

    // La clave remonta los campos al navegar: defaultValue solo se lee al montar
    return <SearchBarFields key={`${pathname}?${initialTerm}`} categories={categories} initialTerm={initialTerm} initialCategory={initialCategory}/>;
};

export default CurrentSearchFields;
