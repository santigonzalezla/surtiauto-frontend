import Link from 'next/link';
import {Car} from '@/app/components/svg';
import styles from './logo.module.css';

// Logo C1: SURTI y el carro en text/primary (marino en claro, blanco en oscuro); AUTO en naranja;
// el sello "by Palermo" siempre debajo. Es la marca: por eso es el único texto en mayúsculas.
interface LogoProps
{
    tone?: 'light' | 'dark';
}

const Logo = ({tone = 'light'}: LogoProps) =>
(
    <Link href="/" className={styles.logo} data-tone={tone} aria-label="Surtiauto by Palermo, ir al inicio">
        <span className={styles.wordmark} aria-hidden="true">
            <span>SURTI</span>
            <Car className={styles.car}/>
            <span className={styles.accent}>AUTO</span>
        </span>
        <span className={styles.seal} aria-hidden="true">
            <span>by</span>
            <span className={styles.palermo}>PALERMO</span>
        </span>
    </Link>
);

export default Logo;
