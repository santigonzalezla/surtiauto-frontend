// Variables públicas del frontend: se leen solo aquí
// Sin '/' final: las rutas se arman como `${SITE_URL}/catalogo` y una barra de más duplica la barra
const withoutTrailingSlash = (url: string): string => url.replace(/\/+$/, '');

export const API_BASE_URL = withoutTrailingSlash(process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5001/api');
export const SITE_URL     = withoutTrailingSlash(process.env.NEXT_PUBLIC_SITE_URL     || 'http://localhost:3000');
// Contenedor de GTM (carga GA4 y Clarity). Vacío en local: el banner funciona igual, pero no se mide nada
export const GTM_ID       = process.env.NEXT_PUBLIC_GTM_ID       || '';

export const SITE_NAME        = 'Surtiauto by Palermo';
export const SITE_DESCRIPTION = 'Repuestos y aseo automotriz con precio por volumen: entre más llevas, menos pagas. Pide por WhatsApp.';

// Pista en localStorage para saber si vale la pena intentar el refresh al cargar
export const SESSION_HINT_KEY = 'sa_has_session';
export const CART_STORAGE_KEY = 'sa_cart';

// Número de ventas por WhatsApp con indicativo 57 (debe coincidir con WHATSAPP_NUMBER del backend)
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '573000000000';
