import {expect, test} from '@playwright/test';
import {dismissConsentBanner, findProductWithPriceTiers, interceptConsentProof, SHOULD_CREATE_ORDER, toCopDigits, watchPageProblems} from './support/production';

// ─── TIENDA ───────────────────────────────────────────────────────────────────
// El recorrido que hace un cliente: home → catálogo → ficha → carrito con precio por escala.

test.beforeEach(async ({page}) =>
{
    await interceptConsentProof(page);
});

test('la home muestra productos del catálogo real', async ({page}) =>
{
    const pageProblems = watchPageProblems(page);
    await page.goto('/');

    await expect(page.getByText('Estamos actualizando el catálogo')).toHaveCount(0);
    await expect(page.locator('a[href^="/producto/"]').first()).toBeVisible();
    expect(pageProblems).toEqual([]);
});

test('el catálogo lista productos y abre la ficha', async ({page}) =>
{
    const pageProblems = watchPageProblems(page);
    await page.goto('/catalogo');
    await dismissConsentBanner(page);

    const firstProductLink = page.locator('main a[href^="/producto/"]').first();
    await expect(firstProductLink).toBeVisible();
    await firstProductLink.click();

    await expect(page).toHaveURL(/\/producto\//);
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    expect(pageProblems).toEqual([]);
});

test('el carrito cobra el precio de la escala que alcanza la cantidad', async ({page}) =>
{
    const pageProblems   = watchPageProblems(page);
    const product        = await findProductWithPriceTiers();
    const firstPriceTier = product.priceTiers[0];

    await page.goto(`/producto/${product.slug}`);
    await dismissConsentBanner(page);
    await expect(page.getByRole('heading', {level: 1, name: product.name})).toBeVisible();

    // Sube hasta la primera escala con el botón "+" de la ficha
    const increaseButton = page.getByRole('main').getByRole('button', {name: 'Agregar una unidad'}).first();
    for (let unitCount = 1; unitCount < firstPriceTier.minQuantity; unitCount += 1) await increaseButton.click();

    await page.getByRole('main').getByRole('button', {name: /^Agregar/}).last().click();

    await page.goto('/carrito');
    const expectedTotal = toCopDigits(firstPriceTier.unitPrice * firstPriceTier.minQuantity);
    await expect(page.getByRole('main')).toContainText(product.name);
    await expect(page.getByRole('main')).toContainText(expectedTotal);
    await expect(page.getByRole('button', {name: 'Pedir por WhatsApp'})).toBeEnabled();
    expect(pageProblems).toEqual([]);
});

test('el pedido por WhatsApp se registra y abre el chat', async ({page, context}) =>
{
    test.skip(!SHOULD_CREATE_ORDER, 'Crea un pedido real: solo con E2E_CREATE_ORDER=1');

    const product = await findProductWithPriceTiers();
    await page.goto(`/producto/${product.slug}`);
    await dismissConsentBanner(page);
    await page.getByRole('main').getByRole('button', {name: /^Agregar/}).last().click();
    await page.goto('/carrito');

    const orderResponsePromise = page.waitForResponse(response => response.url().endsWith('/api/whatsapp-order') && response.request().method() === 'POST');
    const chatPagePromise      = context.waitForEvent('page');
    await page.getByRole('button', {name: 'Pedir por WhatsApp'}).click();

    const orderResponse = await orderResponsePromise;
    expect(orderResponse.status()).toBe(201);
    const createdOrder = await orderResponse.json() as {orderNumber: string; whatsappUrl: string};
    expect(createdOrder.whatsappUrl).toMatch(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//);

    const chatPage = await chatPagePromise;
    await expect.poll(() => chatPage.url()).toMatch(/whatsapp/);
    test.info().annotations.push({type: 'pedido creado', description: createdOrder.orderNumber});
});
