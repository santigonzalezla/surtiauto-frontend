'use client';

import {useEffect} from 'react';
import {GENERIC_API_ERROR} from '@/app/interfaces/api-error';
import {reportError} from '@/lib/monitoring/sentry-client';
import {fontVariables} from './fonts/fonts';
import './globals.css';

// Último recurso: falló el layout raíz, así que esta pantalla reemplaza todo el documento.
// No depende de contextos ni de la API (pueden ser justo lo que falló).
export default function GlobalError({error}: {error: Error & {digest?: string}})
{
    useEffect(() => reportError(error), [error]);

    return (
        <html lang="es-CO" className={fontVariables}>
            <body>
                <main style={{display: 'grid', placeItems: 'center', minHeight: '100vh', padding: '2rem', textAlign: 'center'}}>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center', maxWidth: '32rem'}}>
                        <p style={{fontFamily: 'var(--font-mono)', fontSize: '0.8125rem', color: 'var(--text-secondary)'}}>
                            {GENERIC_API_ERROR.code}{error.digest && ` · ref. ${error.digest}`}
                        </p>
                        <h1 style={{fontSize: '2rem', lineHeight: '2.5rem', fontWeight: 700}}>La tienda tuvo un problema</h1>
                        <p style={{color: 'var(--text-secondary)', lineHeight: '1.625rem'}}>Ya nos llegó el aviso. Recarga la página en unos segundos.</p>
                        {/* Recarga completa a propósito: el layout raíz falló y no hay router en el que confiar */}
                        {/* oxlint-disable-next-line next/no-html-link-for-pages */}
                        <a href="/" style={{marginTop: '1rem', padding: '0.75rem 1.5rem', fontWeight: 600, color: 'var(--white)', background: 'var(--navy)', borderRadius: 'var(--radius-full)'}}>
                            Volver al inicio
                        </a>
                    </div>
                </main>
            </body>
        </html>
    );
}
