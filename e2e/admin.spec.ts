import {expect, test} from '@playwright/test';
import {ADMIN_EMAIL, ADMIN_PASSWORD, watchPageProblems} from './support/production';

// ─── PANEL ────────────────────────────────────────────────────────────────────
// El login real solo corre si la CI tiene las credenciales de un usuario de prueba (E2E_ADMIN_*).

test('el login rechaza credenciales inválidas con un mensaje claro', async ({page}) =>
{
    await page.goto('/admin/ingresar');
    await page.getByLabel('Correo').fill('nadie@ejemplo.com');
    await page.getByLabel('Contraseña', {exact: true}).fill('no-es-la-clave-123');
    await page.getByRole('button', {name: 'Entrar'}).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/ingresar/);
});

test('el admin entra al panel y la sesión sobrevive a recargar', async ({page}) =>
{
    test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, 'Sin E2E_ADMIN_EMAIL y E2E_ADMIN_PASSWORD');

    const pageProblems = watchPageProblems(page);
    await page.goto('/admin/ingresar');
    await page.getByLabel('Correo').fill(ADMIN_EMAIL);
    await page.getByLabel('Contraseña', {exact: true}).fill(ADMIN_PASSWORD);
    await page.getByRole('button', {name: 'Entrar'}).click();

    await expect(page).toHaveURL(/\/admin$/);
    // La cookie de refresh (cross-site entre vercel.app y railway.app) restaura la sesión
    await page.reload();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', {level: 1, name: 'Dashboard'})).toBeVisible();
    expect(pageProblems).toEqual([]);
});
