import type {Metadata, Viewport} from 'next';
import Script from 'next/script';
import {Toaster} from 'sonner';
import {AuthProvider} from '@/context/AuthContext';
import {CartProvider} from '@/context/CartContext';
import {CONSENT_DEFAULT_SCRIPT} from '@/lib/analytics/consent-default';
import {SITE_DESCRIPTION, SITE_NAME, SITE_URL} from '@/lib/constants';
import {fontVariables} from './fonts/fonts';
import './globals.css';

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title:        {template: '%s | Surtiauto', default: SITE_NAME},
    description:  SITE_DESCRIPTION,
    applicationName: SITE_NAME,
    // Base para todas las páginas; cada ficha sobrescribe título, descripción, URL e imagen
    openGraph:    {type: 'website', locale: 'es_CO', siteName: SITE_NAME},
    twitter:      {card: 'summary_large_image'},
};

export const viewport: Viewport = {
    themeColor: '#0B2545',
};

export default function RootLayout({children}: Readonly<{children: React.ReactNode}>)
{
    return (
        // suppressHydrationWarning: extensiones del navegador (grabadores, traductores) agregan atributos
        // al <html> antes de que React hidrate. Solo aplica a los atributos de esta etiqueta, no a sus hijos.
        <html lang="es-CO" className={fontVariables} suppressHydrationWarning>
            <head>
                {/* Consentimiento denegado por defecto, antes de que GTM cargue (lo carga StoreShell) */}
                <Script id="consent-default" strategy="beforeInteractive">{CONSENT_DEFAULT_SCRIPT}</Script>
            </head>
            <body>
                <Toaster position="top-center" richColors closeButton duration={3500}/>
                <AuthProvider>
                    <CartProvider>{children}</CartProvider>
                </AuthProvider>
            </body>
        </html>
    );
}
