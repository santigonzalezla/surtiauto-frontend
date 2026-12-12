import {Chevron, Search} from '@/app/components/svg';
import type {Category} from '@/app/interfaces/interfaces';
import styles from './searchbar.module.css';

// Formulario GET nativo a /buscar: funciona sin JavaScript y la URL queda compartible
const SearchBar = ({categories}: {categories: Category[]}) =>
(
    <search className={styles.wrapper}>
    <form action="/buscar" method="get" className={styles.searchBar}>
        <label className={styles.category}>
            <span className="visually-hidden">Categoría</span>
            <select name="categoria" defaultValue="" className={styles.select}>
                <option value="">Todas</option>
                {categories.map(category => <option key={category.id} value={category.slug}>{category.name}</option>)}
            </select>
            <Chevron className={styles.chevron} aria-hidden="true"/>
        </label>
        <Search className={styles.searchIcon} aria-hidden="true"/>
        <label className={styles.field}>
            <span className="visually-hidden">Buscar productos</span>
            <input
                type="search"
                name="q"
                required
                minLength={2}
                maxLength={100}
                placeholder="Busca producto, referencia o medida (ej. 205/55 R16)"
                className={styles.input}
            />
        </label>
        <button type="submit" className={styles.submit}>Buscar</button>
    </form>
    </search>
);

export default SearchBar;
