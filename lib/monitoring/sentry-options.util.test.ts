import {describe, expect, it} from 'vitest';
import {scrubEvent, scrubSensitiveUrl} from './sentry-options.util';

describe('sentry-options.util', () =>
{
    it('oculta el token de invitación y otros datos de la URL', () =>
    {
        expect(scrubSensitiveUrl('https://surtiauto.com.co/admin/activar?token=abc123&next=/admin')).toBe('https://surtiauto.com.co/admin/activar?token=[oculto]&next=/admin');
        expect(scrubSensitiveUrl('/buscar?q=llanta&email=ana@correo.com#top')).toBe('/buscar?q=llanta&email=[oculto]#top');
        expect(scrubSensitiveUrl('/catalogo?categoria=llantas')).toBe('/catalogo?categoria=llantas');
    });

    it('limpia la URL del evento y de las migas de pan', () =>
    {
        const sentryEvent = scrubEvent({
            request:     {url: 'https://surtiauto.com.co/admin/activar?token=abc'},
            breadcrumbs: [{data: {from: '/admin/activar?token=abc', to: '/admin'}}, {data: {url: 'https://api/x?code=9'}}, {message: 'sin datos'}],
        });
        expect(sentryEvent.request?.url).toBe('https://surtiauto.com.co/admin/activar?token=[oculto]');
        expect(sentryEvent.breadcrumbs?.[0].data).toEqual({from: '/admin/activar?token=[oculto]', to: '/admin'});
        expect(sentryEvent.breadcrumbs?.[1].data?.url).toBe('https://api/x?code=[oculto]');
    });
});
