import type {Metadata} from 'next';
import {SITE_NAME} from '@/lib/constants';

// Metadata de páginas fijas: título, descripción, canonical y Open Graph con la imagen de marca
export const buildPageMetadata = (title: string, description: string, path: string): Metadata => ({
    title,
    description,
    alternates: {canonical: path},
    openGraph:  {type: 'website', siteName: SITE_NAME, locale: 'es_CO', url: path, title, description},
});
