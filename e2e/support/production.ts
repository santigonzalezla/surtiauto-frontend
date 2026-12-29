import {expect, type Page} from '@playwright/test';

// ─── ENTORNO ──────────────────────────────────────────────────────────────────
// La suite corre contra un despliegue real: solo lee, salvo los pasos que se activan a propósito.

export const API_BASE_URL = process.env.E2E_API_BASE_URL || 'https://surtiauto-backend-production.up.railway.app/api';
export const ADMIN_EMAIL    = process.env.E2E_ADMIN_EMAIL || '';
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || '';
// Crea un pedido real en la base: solo para validar a mano un despliegue nuevo, nunca en cada push
export const SHOULD_CREATE_ORDER = process.env.E2E_CREATE_ORDER === '1';

export interface PriceTier
{
    minQuantity: number;
    unitPrice:   number;
}

export interface StoreProduct
{
    slug:       string;
    name:       string;
    basePrice:  number;
    stock:      number;
    isInStock:  boolean;
    priceTiers: PriceTier[];
}

// ─── DATOS ────────────────────────────────────────────────────────────────────

// El primer producto disponible con escala de precio: así la prueba no depende de un slug fijo
export const findProductWithPriceTiers = async (): Promise<StoreProduct> =>
{
    const response = await fetch(`${API_BASE_URL}/product?limit=50`);
    expect(response.status, 'la API pública de productos responde').toBe(200);

    const {data: products} = await response.json() as {data: StoreProduct[]};
    const product          = products.find(candidate => candidate.isInStock && candidate.priceTiers.length > 0);
    if (!product) throw new Error('No hay productos con escala de precio y stock para probar');
    return product;
};

// Los montos llegan como "$ 1.196.000": se comparan solo los dígitos con sus puntos
export const toCopDigits = (amount: number): string => new Intl.NumberFormat('es-CO').format(amount);

// ─── PÁGINA ───────────────────────────────────────────────────────────────────

// Junta violaciones de CSP y errores de JavaScript para fallar si una página los produce
export const watchPageProblems = (page: Page): string[] =>
{
    const pageProblems: string[] = [];
    page.on('pageerror', pageError => pageProblems.push(`error de JS: ${pageError.message}`));
    page.on('console', consoleMessage =>
    {
        if (consoleMessage.text().includes('Content Security Policy')) pageProblems.push(`CSP: ${consoleMessage.text()}`);
    });
    return pageProblems;
};

// La prueba de consentimiento es evidencia legal: la suite no escribe filas en ConsentRecord
export const interceptConsentProof = async (page: Page): Promise<string[][]> =>
{
    const recordedCategories: string[][] = [];
    await page.route('**/api/consent', async route =>
    {
        const {categories} = route.request().postDataJSON() as {categories: string[]};
        recordedCategories.push(categories);
        await route.fulfill({status: 201, contentType: 'application/json', body: '{}'});
    });
    return recordedCategories;
};

// Cierra el banner sin aceptar nada, para que no tape los botones en las pruebas de compra
export const dismissConsentBanner = async (page: Page) =>
{
    const rejectButton = page.getByRole('button', {name: 'Rechazar todo'});
    if (await rejectButton.isVisible().catch(() => false)) await rejectButton.click();
};
