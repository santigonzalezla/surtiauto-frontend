import {expect, test} from '@playwright/test';
import {API_BASE_URL} from './support/production';

// ─── PLATAFORMA ───────────────────────────────────────────────────────────────
// Lo que no se ve pero sostiene el sitio: salud, headers, SEO técnico y la API.

test('la salud del front y de la API responden', async ({request}) =>
{
    expect((await request.get('/api/health')).status()).toBe(200);

    const readyResponse = await request.get(`${API_BASE_URL}/health/ready`);
    expect(readyResponse.status()).toBe(200);
    expect((await readyResponse.json()).details.database.status).toBe('up');
});

test('las páginas llevan los headers de seguridad', async ({request}) =>
{
    const headers = (await request.get('/')).headers();

    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['strict-transport-security']).toContain('max-age=');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-powered-by']).toBeUndefined();
});

test('robots y sitemaps publican las fichas con el dominio real', async ({request, baseURL}) =>
{
    const robotsText = await (await request.get('/robots.txt')).text();
    expect(robotsText).toMatch(/Disallow: \/admin/);
    // Sin NEXT_PUBLIC_SITE_URL las URLs salen con localhost y Google indexa direcciones rotas
    expect(robotsText).not.toContain('localhost');

    const sitemapUrls = [...robotsText.matchAll(/^Sitemap: (.+)$/gm)].map(sitemapMatch => new URL(sitemapMatch[1].trim()).pathname);
    expect(sitemapUrls).toEqual(expect.arrayContaining(['/sitemap.xml', '/producto/sitemap/0.xml']));

    const productSitemapText = await (await request.get('/producto/sitemap/0.xml')).text();
    expect(productSitemapText).toContain(`${new URL(baseURL ?? '').origin}/producto/`);
});

test('la revalidación exige el secreto compartido', async ({request}) =>
{
    const revalidateResponse = await request.post('/api/revalidate', {data: {tags: ['products']}});
    expect(revalidateResponse.status()).toBe(401);
});

test('la API solo acepta el origen del front', async ({request, baseURL}) =>
{
    const preflightFor = (origin: string) => request.fetch(`${API_BASE_URL}/whatsapp-order`, {
        method:  'OPTIONS',
        headers: {'Origin': origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type'},
    });

    const frontOrigin = new URL(baseURL ?? '').origin;
    expect((await preflightFor(frontOrigin)).headers()['access-control-allow-origin']).toBe(frontOrigin);
    expect((await preflightFor('https://evil.example')).headers()['access-control-allow-origin']).toBeUndefined();
});

test('la API responde errores con código del catálogo', async ({request}) =>
{
    const missingResponse = await request.get(`${API_BASE_URL}/no-existe`);
    expect(missingResponse.status()).toBe(404);
    expect((await missingResponse.json()).code).toBe('DATA_001');

    const protectedResponse = await request.get(`${API_BASE_URL}/admin/whatsapp-order`);
    expect(protectedResponse.status()).toBe(401);
    expect((await protectedResponse.json()).code).toBe('AUTH_002');
});
