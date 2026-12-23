'use client';

import {useEffect} from 'react';
import {trackSearch} from '@/lib/analytics/track';

// Búsqueda hecha (también sin resultados: son las que dicen qué falta en el catálogo)
const SearchTracker = ({searchTerm, resultCount}: {searchTerm: string; resultCount: number}) =>
{
    useEffect(() => { trackSearch(searchTerm, resultCount); }, [searchTerm, resultCount]);
    return null;
};

export default SearchTracker;
