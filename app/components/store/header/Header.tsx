import CartButton from '@/app/components/store/cartbutton/CartButton';
import SearchBar from '@/app/components/store/searchbar/SearchBar';
import Logo from '@/app/components/shared/logo/Logo';
import type {Category} from '@/app/interfaces/interfaces';
import styles from './header.module.css';

const Header = ({categories}: {categories: Category[]}) =>
(
    <header className={styles.header}>
        <div className={styles.inner}>
            <Logo/>
            <div className={styles.search}>
                <SearchBar categories={categories}/>
            </div>
            <CartButton/>
        </div>
    </header>
);

export default Header;
