import {expect, test} from '@playwright/test';
import {interceptConsentProof} from './support/production';

// ─── CONSENTIMIENTO ───────────────────────────────────────────────────────────
// Nada se mide sin aceptar: el banner aparece, guarda la decisión y deja la prueba al backend.

// vanilla-cookieconsent no muestra el banner a los bots (navigator.webdriver); el navegador de prueba lo es
test.beforeEach(async ({page}) =>
{
    await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', {get: () => false}));
});

const readConsentUpdates = (page: import('@playwright/test').Page) =>
    page.evaluate(() => (window.dataLayer ?? [])
        .map(entry => Array.from(entry as ArrayLike<unknown>))
        .filter(entry => entry[0] === 'consent')
        .map(entry => ({command: entry[1], analytics: (entry[2] as Record<string, string>).analytics_storage})));

test('todo arranca denegado y el banner da el mismo peso a las tres opciones', async ({page}) =>
{
    await interceptConsentProof(page);
    await page.goto('/');

    await expect(page.getByText('Tú decides qué medimos')).toBeVisible();
    for (const buttonName of ['Aceptar todo', 'Rechazar todo', 'Configurar']) await expect(page.getByRole('button', {name: buttonName}).first()).toBeVisible();
    expect((await readConsentUpdates(page))[0]).toEqual({command: 'default', analytics: 'denied'});
});

test('aceptar concede la analítica y envía la prueba del consentimiento', async ({page}) =>
{
    const recordedCategories = await interceptConsentProof(page);
    await page.goto('/');
    await page.getByRole('button', {name: 'Aceptar todo'}).first().click();

    await expect(page.getByText('Tú decides qué medimos')).toBeHidden();
    await expect.poll(() => recordedCategories.length).toBe(1);
    expect(recordedCategories[0]).toEqual(expect.arrayContaining(['necessary', 'analytics']));
    expect(await readConsentUpdates(page)).toContainEqual({command: 'update', analytics: 'granted'});
});

test('rechazar no deja cookies de medición y se recuerda al recargar', async ({page, context}) =>
{
    await interceptConsentProof(page);
    await page.goto('/');
    await page.getByRole('button', {name: 'Rechazar todo'}).first().click();
    await page.reload();

    await expect(page.getByText('Tú decides qué medimos')).toBeHidden();
    const cookieNames = (await context.cookies()).map(cookie => cookie.name);
    expect(cookieNames.filter(cookieName => /^(_ga|_gid|_clck|_clsk|_fbp|_gcl)/.test(cookieName))).toEqual([]);
});
