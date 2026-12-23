'use client';

import {showPreferences} from 'vanilla-cookieconsent';
import styles from './cookiepreferencesbutton.module.css';

// "Preferencias de cookies": cambiar la decisión debe ser tan fácil como tomarla. El pie de página
// pasa su propia clase; en un texto se ve como enlace.
const CookiePreferencesButton = ({className = styles.button}: {className?: string}) =>
(
    <button type="button" className={className} onClick={() => showPreferences()}>
        Preferencias de cookies
    </button>
);

export default CookiePreferencesButton;
