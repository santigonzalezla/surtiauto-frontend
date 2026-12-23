// Consent Mode v2 en modo básico: todo denegado hasta que el usuario decida en el banner.
// Corre antes de GTM (layout raíz, beforeInteractive); sin esto GTM asumiría el consentimiento concedido.
export const CONSENT_DEFAULT_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    analytics_storage: 'denied', functionality_storage: 'denied', personalization_storage: 'denied',
    security_storage: 'granted', wait_for_update: 500
});
gtag('set', 'ads_data_redaction', true);`;
