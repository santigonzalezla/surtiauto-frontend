import type {CookieConsentConfig} from 'vanilla-cookieconsent';

// ─── BANNER DE COOKIES ─────────────────────────────────────────────────────────
// Súbelo cuando cambie la política o se agregue una herramienta: el banner vuelve a preguntar a todos
export const CONSENT_REVISION = 1;

export const COOKIE_POLICY_PATH = '/legal/cookies';
export const DATA_POLICY_PATH   = '/legal/tratamiento-de-datos';

// El pie del banner separa los enlaces solo: sin " · " entre ellos
const POLICY_LINKS = `<a href="${COOKIE_POLICY_PATH}">Política de cookies</a><a href="${DATA_POLICY_PATH}">Tratamiento de datos</a>`;

// Borrador: lo valida el abogado del cliente junto con la política de cookies
export const CONSENT_TEXTS_ES: CookieConsentConfig['language']['translations'][string] = {
    consentModal: {
        title:              'Tú decides qué medimos',
        description:        'Usamos cookies necesarias para que la tienda funcione (tu carrito, por ejemplo). Con tu permiso, también usamos cookies de medición para saber qué páginas sirven y mejorar la tienda. Puedes cambiar tu decisión cuando quieras desde el pie de página.',
        acceptAllBtn:       'Aceptar todo',
        acceptNecessaryBtn: 'Rechazar todo',
        showPreferencesBtn: 'Configurar',
        footer:             POLICY_LINKS,
    },
    preferencesModal: {
        title:              'Preferencias de cookies',
        acceptAllBtn:       'Aceptar todo',
        acceptNecessaryBtn: 'Rechazar todo',
        savePreferencesBtn: 'Guardar mi elección',
        closeIconLabel:     'Cerrar',
        sections:           [
            {
                description: 'Elige qué cookies aceptas. Las necesarias no se pueden apagar porque sin ellas la tienda no funciona.',
            },
            {
                title:          'Necesarias',
                description:    'Guardan tu carrito, tu sesión del panel y esta elección. No miden lo que haces.',
                linkedCategory: 'necessary',
            },
            {
                title:          'Medición',
                description:    'Google Analytics y Microsoft Clarity: cuántas personas visitan la tienda, qué páginas ven y dónde se traban (con mapas de calor y grabaciones de la sesión con los campos ocultos). Nos ayudan a mejorarla.',
                linkedCategory: 'analytics',
            },
            {
                title:          'Publicidad',
                description:    'Permiten medir las campañas y mostrarte anuncios relacionados con lo que buscaste. Hoy no hacemos campañas: si lo activas, quedará listo para cuando las hagamos.',
                linkedCategory: 'marketing',
            },
            {
                title:       'Más información',
                description: `Lee la <a href="${COOKIE_POLICY_PATH}">política de cookies</a> y la <a href="${DATA_POLICY_PATH}">política de tratamiento de datos</a> para saber qué cookies usamos y cómo ejercer tus derechos.`,
            },
        ],
    },
};

// Cookies que se borran al rechazar la categoría: GA4 (_ga, _ga_<id>) y Clarity (_clck, _clsk)
const ANALYTICS_COOKIES = [{name: /^_ga/}, {name: '_gid'}, {name: /^_cl(ck|sk)$/}];
const MARKETING_COOKIES = [{name: /^_gcl/}, {name: '_fbp'}];

export const CONSENT_CATEGORIES: CookieConsentConfig['categories'] = {
    necessary: {enabled: true, readOnly: true},
    analytics: {autoClear: {cookies: ANALYTICS_COOKIES}},
    marketing: {autoClear: {cookies: MARKETING_COOKIES}},
};
