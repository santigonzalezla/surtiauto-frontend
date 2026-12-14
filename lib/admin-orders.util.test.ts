import {describe, expect, it} from 'vitest';
import {buildOrdersUrl, calculateVolumeSavings, describeCustomer, describeInbox, describeOrderSize, describeTier} from './admin-orders.util';

const orderLine = (overrides: Partial<Parameters<typeof calculateVolumeSavings>[0][number]> = {}) => ({
    productId: 'id', productName: 'Llanta', sku: 'LLA-1', quantity: 5, unitPrice: 299_000, lineTotal: 1_495_000,
    basePrice: 340_000, tierMinQuantity: 4, tierMaxQuantity: 7, imageUrl: null, ...overrides,
});

describe('admin-orders.util', () =>
{
    it('describe la escala aplicada', () =>
    {
        expect(describeTier(orderLine())).toBe('Escala 4–7');
        expect(describeTier(orderLine({tierMinQuantity: 12, tierMaxQuantity: null}))).toBe('Escala 12+');
        expect(describeTier(orderLine({tierMinQuantity: 1, tierMaxQuantity: 1}))).toBe('Escala 1');
        expect(describeTier(orderLine({tierMinQuantity: null, tierMaxQuantity: null}))).toBeNull();
    });

    it('el ahorro por volumen ignora las líneas sin precio base', () =>
    {
        expect(calculateVolumeSavings([orderLine(), orderLine({basePrice: null}), orderLine({quantity: 2, unitPrice: 148_000, basePrice: 148_000})])).toBe(205_000);
    });

    it('arma los textos de la lista y el subtítulo', () =>
    {
        expect(describeCustomer({customerName: '  '})).toBe('Cliente sin registrar');
        expect(describeOrderSize({itemCount: 19, items: [orderLine(), orderLine(), orderLine()]})).toBe('19 u · 3 productos');
        expect(describeInbox({pending: 1, confirmed: 3, cancelled: 0, total: 4, recentDays: 14, recentCount: 4})).toBe('4 pedidos en 14 días · 1 pendiente por atender');
    });

    it('la pestaña Todos no filtra por estado', () =>
    {
        expect(buildOrdersUrl('pending', 2)).toBe('admin/whatsapp-order?page=2&limit=30&status=SENT');
        expect(buildOrdersUrl('all', 1)).toBe('admin/whatsapp-order?page=1&limit=30');
    });
});
