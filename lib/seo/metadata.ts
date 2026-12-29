import type {Metadata} from 'next';
import {SITE_NAME} from '@/lib/constants';

// Imagen de marca de app/opengraph-image.tsx. Va explícita: un openGraph propio en la página reemplaza
// el del layout y sin ella WhatsApp y Facebook muestran el enlace sin foto.
const BRAND_OG_IMAGE = {url: '/opengraph-image', width: 1200, height: 630, alt: SITE_NAME};

// Metadata de páginas fijas: título, descripción, canonical y Open Graph con la imagen de marca
export const buildPageMetadata = (title: string, description: string, path: string): Metadata => ({
    title,
    description,
    alternates: {canonical: path},
    openGraph:  {type: 'website', siteName: SITE_NAME, locale: 'es_CO', url: path, title, description, images: [BRAND_OG_IMAGE]},
});
