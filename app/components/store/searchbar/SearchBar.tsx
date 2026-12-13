import {Suspense} from 'react';
import CurrentSearchFields from './CurrentSearchFields';
import SearchBarFields from './SearchBarFields';
import type {Category} from '@/app/interfaces/interfaces';
import styles from './searchbar.module.css';

// Formulario GET nativo a /buscar: funciona sin JavaScript y la URL queda compartible.
// Suspense: leer la URL en el cliente no debe volver dinámica toda la página.
const SearchBar = ({categories}: {categories: Category[]}) =>
(
    <search className={styles.wrapper}>
        <form action="/buscar" method="get" className={styles.searchBar}>
            <Suspense fallback={<SearchBarFields categories={categories} initialTerm="" initialCategory=""/>}>
                <CurrentSearchFields categories={categories}/>
            </Suspense>
            <button type="submit" className={styles.submit}>Buscar</button>
        </form>
    </search>
);

export default SearchBar;
