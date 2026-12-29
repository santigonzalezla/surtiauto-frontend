'use client';

import {useEffect} from 'react';
import {RotateCcw, TriangleAlert} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import {GENERIC_API_ERROR} from '@/app/interfaces/api-error';
import {reportError} from '@/lib/monitoring/sentry-client';
import styles from './errorview.module.css';

interface ErrorViewProps
{
    error:          Error & {digest?: string};
    onRetry:        () => void;
    secondaryAction: {label: string; href: string; isExternal?: boolean; icon?: React.ReactNode};
}

// Pantalla de error de una ruta (error.tsx): reporta a Sentry y muestra un mensaje del catálogo, nunca el
// error crudo. La referencia (digest de Next) permite encontrar el evento en Sentry si el cliente la envía.
const ErrorView = ({error, onRetry, secondaryAction}: ErrorViewProps) =>
{
    useEffect(() => reportError(error), [error]);

    return (
        <section className={styles.errorView} role="alert" aria-labelledby="error-title">
            <span className={styles.icon} aria-hidden="true"><TriangleAlert/></span>
            <p className={styles.code}>{GENERIC_API_ERROR.code}{error.digest && ` · ref. ${error.digest}`}</p>
            <h1 id="error-title" className={styles.title}>Algo salió mal en esta página</h1>
            <p className={styles.text}>Ya nos llegó el aviso. Intenta de nuevo; si sigue pasando, escríbenos y lo resolvemos.</p>
            <div className={styles.actions}>
                <Button size="large" onClick={onRetry} icon={<RotateCcw/>}>Intentar de nuevo</Button>
                <Button variant="secondary" size="large" href={secondaryAction.href} isExternal={secondaryAction.isExternal} icon={secondaryAction.icon}>
                    {secondaryAction.label}
                </Button>
            </div>
        </section>
    );
};

export default ErrorView;
