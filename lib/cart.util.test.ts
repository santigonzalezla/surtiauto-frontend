import {addCartItem, buildCartLineView, buildOrderPreview, countCartUnits, estimateCartTotal, findClosestNextTier, removeCartItem, summarizeCart, updateCartItemQuantity, type CartItem} from './cart.util';

const buildCartItem = (overrides: Partial<CartItem> = {}): CartItem => ({
    productId:  'product-1',
    slug:       'filtro-aceite',
    name:       'Filtro de aceite',
    sku:        'FA-001',
    imageUrl:   null,
    basePrice:  12_000,
    priceTiers: [{minQuantity: 6, unitPrice: 10_500}],
    stock:      10,
    quantity:   2,
    ...overrides,
});

describe('cart.util', () =>
{
    it('suma la cantidad cuando el producto ya está y no pasa del stock', () =>
    {
        const cartItems = addCartItem([buildCartItem()], buildCartItem({quantity: 20}));

        expect(cartItems).toHaveLength(1);
        expect(cartItems[0].quantity).toBe(10);
    });

    it('agrega un producto nuevo al final', () =>
    {
        const cartItems = addCartItem([buildCartItem()], buildCartItem({productId: 'product-2'}));

        expect(cartItems.map(cartItem => cartItem.productId)).toEqual(['product-1', 'product-2']);
    });

    it('nunca deja una cantidad menor a 1', () =>
    {
        expect(updateCartItemQuantity([buildCartItem()], 'product-1', 0)[0].quantity).toBe(1);
    });

    it('cuenta unidades y estima el total con las escalas', () =>
    {
        const cartItems = [buildCartItem({quantity: 6}), buildCartItem({productId: 'product-2', quantity: 1, priceTiers: []})];

        expect(countCartUnits(cartItems)).toBe(7);
        expect(estimateCartTotal(cartItems)).toBe(6 * 10_500 + 12_000);
        expect(removeCartItem(cartItems, 'product-2')).toHaveLength(1);
    });
});

describe('vista del carrito', () =>
{
    const tireItem = buildCartItem({
        productId: 'tire', name: 'Llanta', basePrice: 320_000, stock: 20, quantity: 5,
        priceTiers: [{minQuantity: 4, unitPrice: 299_000}, {minQuantity: 8, unitPrice: 284_000}],
    });

    it('calcula la línea con las escalas guardadas y prefiere la cotización del servidor', () =>
    {
        const localView = buildCartLineView(tireItem);
        expect(localView).toMatchObject({unitPrice: 299_000, lineTotal: 1_495_000, baseTotal: 1_600_000, rangeLabel: '4–7 u', nextTier: {minQuantity: 8, unitPrice: 284_000}});

        const quotedView = buildCartLineView(tireItem, {productId: 'tire', productName: 'Llanta', sku: 'LL', slug: 'llanta', quantity: 5, unitPrice: 290_000, lineTotal: 1_450_000, stock: 20, nextTier: null});
        expect(quotedView).toMatchObject({unitPrice: 290_000, lineTotal: 1_450_000, nextTier: null});
    });

    it('resume subtotal, ahorro y total', () =>
    {
        const cartLineViews = [buildCartLineView(tireItem), buildCartLineView(buildCartItem())];
        expect(summarizeCart(cartLineViews)).toEqual({unitCount: 7, subtotal: 1_624_000, savings: 105_000, total: 1_519_000});
    });

    it('elige la escala más cercana que el stock permite', () =>
    {
        const filterItem = buildCartItem({quantity: 5});   // le falta 1 para 6, con stock 10
        const nudge      = findClosestNextTier([buildCartLineView(tireItem), buildCartLineView(filterItem)]);
        expect(nudge).toMatchObject({missingUnits: 1, nextUnitPrice: 10_500, extraSavings: 9_000});
        expect(nudge?.cartItem.productId).toBe('product-1');

        const shortStockItem = buildCartItem({quantity: 5, stock: 5});
        expect(findClosestNextTier([buildCartLineView(shortStockItem)])).toBeNull();
    });

    it('arma la vista previa del mensaje', () =>
    {
        const preview = buildOrderPreview([buildCartLineView(tireItem)], 1_495_000, amount => `$${amount}`);
        expect(preview).toBe('Hola, quiero hacer este pedido:\n• 5 × Llanta · $299000 c/u\nTotal estimado: $1495000');
    });
});
