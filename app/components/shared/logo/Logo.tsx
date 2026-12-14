import Link from 'next/link';
import {Car} from '@/app/components/svg';
import styles from './logo.module.css';

// Logo C1: SURTI y el carro en text/primary (marino en claro, blanco en oscuro); AUTO en naranja;
// el sello "by Palermo" siempre debajo. Es la marca: por eso es el único texto en mayúsculas.
interface LogoProps
{
    tone?: 'light' | 'dark';
    href?: string;   // el panel lleva al dashboard; la tienda, al inicio
}

const Logo = ({tone = 'light', href = '/'}: LogoProps) =>
(
    <Link href={href} className={styles.logo} data-tone={tone} aria-label={href === '/' ? 'Surtiauto by Palermo, ir al inicio' : 'Surtiauto by Palermo, ir al panel'}>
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
