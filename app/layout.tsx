import type {Metadata, Viewport} from 'next';
import {Toaster} from 'sonner';
import {AuthProvider} from '@/context/AuthContext';
import {CartProvider} from '@/context/CartContext';
import {SITE_DESCRIPTION, SITE_NAME, SITE_URL} from '@/lib/constants';
import {fontVariables} from './fonts/fonts';
import './globals.css';

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title:        {template: '%s | Surtiauto', default: SITE_NAME},
    description:  SITE_DESCRIPTION,
    applicationName: SITE_NAME,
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
            <body>
                <Toaster position="top-center" richColors closeButton duration={3500}/>
                <AuthProvider>
                    <CartProvider>{children}</CartProvider>
                </AuthProvider>
            </body>
        </html>
    );
}
