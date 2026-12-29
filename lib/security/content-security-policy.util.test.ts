import {describe, expect, it} from 'vitest';
import {buildContentSecurityPolicy, toOrigin} from './content-security-policy.util';

const readDirective = (policy: string, directive: string) =>
    policy.split('; ').find(part => part.startsWith(`${directive} `))?.split(' ').slice(1) ?? [];

describe('content-security-policy.util', () =>
{
    const productionPolicy = buildContentSecurityPolicy({apiOrigin: 'https://api.surtiauto.com.co', mediaOrigin: 'https://pub-123.r2.dev', isDevelopment: false});

    it('solo permite scripts del sitio, GTM y Clarity, y nunca eval en producción', () =>
    {
        const scriptSources = readDirective(productionPolicy, 'script-src');
        expect(scriptSources).toEqual(["'self'", "'unsafe-inline'", 'https://www.googletagmanager.com', 'https://www.clarity.ms', 'https://scripts.clarity.ms']);
        expect(productionPolicy).not.toContain('unsafe-eval');
    });

    it('envía datos solo a la API, GA4 y Clarity, y bloquea marcos y objetos', () =>
    {
        expect(readDirective(productionPolicy, 'connect-src')).toContain('https://api.surtiauto.com.co');
        expect(readDirective(productionPolicy, 'connect-src')).not.toContain('ws:');
        expect(readDirective(productionPolicy, 'img-src')).toContain('https://pub-123.r2.dev');
        expect(readDirective(productionPolicy, 'frame-ancestors')).toEqual(["'none'"]);
        expect(readDirective(productionPolicy, 'object-src')).toEqual(["'none'"]);
        expect(productionPolicy.endsWith('upgrade-insecure-requests')).toBe(true);
    });

    it('en desarrollo permite eval y el websocket de recarga, sin forzar https', () =>
    {
        const developmentPolicy = buildContentSecurityPolicy({apiOrigin: 'http://localhost:5001', isDevelopment: true});
        expect(readDirective(developmentPolicy, 'script-src')).toContain("'unsafe-eval'");
        expect(readDirective(developmentPolicy, 'connect-src')).toEqual(expect.arrayContaining(['http://localhost:5001', 'ws:']));
        expect(developmentPolicy).not.toContain('upgrade-insecure-requests');
    });

    it('saca el origen de una URL o de un dominio suelto', () =>
    {
        expect(toOrigin('http://localhost:5001/api')).toBe('http://localhost:5001');
        expect(toOrigin('pub-123.r2.dev')).toBe('https://pub-123.r2.dev');
        expect(toOrigin('')).toBeUndefined();
        expect(toOrigin('no es una url')).toBeUndefined();
    });
});
