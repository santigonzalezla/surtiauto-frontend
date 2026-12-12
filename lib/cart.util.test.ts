import {addCartItem, countCartUnits, estimateCartTotal, removeCartItem, updateCartItemQuantity, type CartItem} from './cart.util';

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
