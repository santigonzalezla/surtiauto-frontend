import {ChevronDown, Search} from 'lucide-react';
import type {Category} from '@/app/interfaces/interfaces';
import {SEARCH_TERM_MAX_LENGTH, SEARCH_TERM_MIN_LENGTH} from '@/lib/catalog-query.util';
import styles from './searchbar.module.css';

interface SearchBarFieldsProps
{
    categories:      Category[];
    initialTerm:     string;
    initialCategory: string;
}

// Campos del buscador; los valores iniciales salen de la URL (CurrentSearchFields)
const SearchBarFields = ({categories, initialTerm, initialCategory}: SearchBarFieldsProps) =>
(
    <>
        <label className={styles.category}>
            <span className="visually-hidden">Categoría</span>
            <select name="categoria" defaultValue={initialCategory} className={styles.select}>
                <option value="">Todas</option>
                {categories.map(category => <option key={category.id} value={category.slug}>{category.name}</option>)}
            </select>
            <ChevronDown className={styles.chevron} aria-hidden="true"/>
        </label>
        <Search className={styles.searchIcon} aria-hidden="true"/>
        <label className={styles.field}>
            <span className="visually-hidden">Buscar productos</span>
            <input
                type="search"
                name="q"
                required
                defaultValue={initialTerm}
                minLength={SEARCH_TERM_MIN_LENGTH}
                maxLength={SEARCH_TERM_MAX_LENGTH}
                placeholder="Busca producto, referencia o medida (ej. 205/55 R16)"
                className={styles.input}
            />
        </label>
    </>
);

export default SearchBarFields;
