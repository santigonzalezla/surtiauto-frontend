'use client';

import {useEffect} from 'react';
import * as CookieConsent from 'vanilla-cookieconsent';
import 'vanilla-cookieconsent/dist/cookieconsent.css';
import './consent-theme.css';
import {toConsentState, toConsentValue} from '@/lib/analytics/analytics.util';
import {CONSENT_CATEGORIES, CONSENT_REVISION, CONSENT_TEXTS_ES} from '@/lib/analytics/consent-config';
import {API_BASE_URL} from '@/lib/constants';
import {allowErrorReplay, denyErrorReplay} from '@/lib/monitoring/sentry-client';

// Pasa la decisión a Consent Mode (GA4), a Clarity y al replay de errores de Sentry. Al retirar la medición,
// Clarity borra sus cookies y el replay deja de grabar.
const applyConsent = (acceptedCategories: string[]) =>
{
    const {isAnalyticsGranted, isMarketingGranted} = toConsentState(acceptedCategories);

    window.gtag?.('consent', 'update', {
        analytics_storage:  toConsentValue(isAnalyticsGranted),
        ad_storage:         toConsentValue(isMarketingGranted),
        ad_user_data:       toConsentValue(isMarketingGranted),
        ad_personalization: toConsentValue(isMarketingGranted),
    });
    window.clarity?.('consentv2', {analytics_Storage: toConsentValue(isAnalyticsGranted), ad_Storage: toConsentValue(isMarketingGranted)});
    if (!isAnalyticsGranted) window.clarity?.('consent', false);

    if (isAnalyticsGranted) allowErrorReplay();
    else denyErrorReplay();
};

// Prueba de la autorización (Ley 1581, art. 17): id anónimo del banner, categorías y versión de la política.
// Nunca bloquea la navegación ni muestra errores: si falla, el banner ya guardó la decisión en el navegador.
const recordConsentProof = (consentId: string, acceptedCategories: string[]) =>
    fetch(`${API_BASE_URL}/consent`, {
        method:    'POST',
        headers:   {'Content-Type': 'application/json'},
        body:      JSON.stringify({anonymousId: consentId, categories: acceptedCategories, revision: CONSENT_REVISION}),
        keepalive: true,
    }).catch(() => undefined);

const handleDecision = ({cookie}: {cookie: CookieConsent.CookieValue}) =>
{
    applyConsent(cookie.categories);
    void recordConsentProof(cookie.consentId, cookie.categories);
};

// Banner de cookies (vanilla-cookieconsent): "Aceptar todo", "Rechazar todo" y "Configurar" con el mismo peso.
// Va solo en la tienda; el panel no se mide.
const ConsentManager = () =>
{
    useEffect(() =>
    {
        void CookieConsent.run({
            revision:       CONSENT_REVISION,
            categories:     CONSENT_CATEGORIES,
            guiOptions:     {
                consentModal:     {layout: 'box', position: 'bottom left', equalWeightButtons: true, flipButtons: false},
                preferencesModal: {layout: 'box', equalWeightButtons: true, flipButtons: false},
            },
            language:       {default: 'es', translations: {es: CONSENT_TEXTS_ES}},
            onFirstConsent: handleDecision,
            onChange:       handleDecision,
            onConsent:      ({cookie}) => applyConsent(cookie.categories),   // cada visita: reaplica lo guardado
        });
    }, []);

    return null;
};

export default ConsentManager;
