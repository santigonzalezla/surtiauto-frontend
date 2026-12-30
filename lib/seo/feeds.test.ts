import {describe, expect, it} from 'vitest';
import type {ProductFeedSource} from '@/app/interfaces/interfaces';
import {buildGoogleFeed, buildOpenAiFeed, hasFeedImage, toFeedItem} from './feeds';

const buildSource = (overrides: Partial<ProductFeedSource> = {}): ProductFeedSource => ({
    id:               'id-1',
    slug:             'aceite-mobil',
    name:             'Aceite Mobil 20W-50 <galón> & más',
    sku:              'ACE-MOB-2050',
    reference:        null,
    gtin:             null,
    brand:            'Mobil',
    shortDescription: 'Aceite mineral',
    basePrice:        98000,
    compareAtPrice:   123000,
    stock:            18,
    updatedAt:        '2026-12-29T17:41:56.477Z',
    category:         {name: 'Aceites y lubricantes'},
    imageUrls:        ['/img/productos/aceite.webp', 'https://media.example.com/2.webp'],
    ...overrides,
});

describe('toFeedItem', () =>
{
    it('con precio tachado manda el normal en price y el de 1 unidad en sale_price', () =>
    {
        const feedItem = toFeedItem(buildSource());
        expect(feedItem.price).toBe('123000 COP');
        expect(feedItem.salePrice).toBe('98000 COP');
    });

    it('sin precio tachado solo manda price', () =>
    {
        const feedItem = toFeedItem(buildSource({compareAtPrice: null}));
        expect(feedItem.price).toBe('98000 COP');
        expect(feedItem.salePrice).toBeNull();
    });

    it('vuelve absolutas las fotos locales y respeta las de R2', () =>
    {
        const feedItem = toFeedItem(buildSource());
        expect(feedItem.imageUrl).toMatch(/^https?:\/\/.+\/img\/productos\/aceite\.webp$/);
        expect(feedItem.additionalImageUrls).toEqual(['https://media.example.com/2.webp']);
    });

    it('sin stock queda agotado', () =>
    {
        expect(toFeedItem(buildSource({stock: 0})).isInStock).toBe(false);
    });
});

describe('hasFeedImage', () =>
{
    it('deja por fuera los productos sin foto', () =>
    {
        expect(hasFeedImage(buildSource({imageUrls: []}))).toBe(false);
    });
});

describe('buildGoogleFeed', () =>
{
    it('escapa el XML y declara que no hay identificador si falta GTIN y referencia', () =>
    {
        const feed = buildGoogleFeed([toFeedItem(buildSource())]);
        expect(feed).toContain('<g:title>Aceite Mobil 20W-50 &lt;galón&gt; &amp; más</g:title>');
        expect(feed).toContain('<g:identifier_exists>no</g:identifier_exists>');
        expect(feed).toContain('<g:availability>in_stock</g:availability>');
    });

    it('con referencia del fabricante manda mpn y no identifier_exists', () =>
    {
        const feed = buildGoogleFeed([toFeedItem(buildSource({reference: '0986AF0051'}))]);
        expect(feed).toContain('<g:mpn>0986AF0051</g:mpn>');
        expect(feed).not.toContain('identifier_exists');
    });
});

describe('buildOpenAiFeed', () =>
{
    it('escribe una línea JSON por producto con el precio que paga el cliente', () =>
    {
        const lines = buildOpenAiFeed([toFeedItem(buildSource()), toFeedItem(buildSource({sku: 'OTRO'}))]).trim().split('\n');
        expect(lines).toHaveLength(2);
        const firstItem = JSON.parse(lines[0]);
        expect(firstItem).toMatchObject({item_id: 'ACE-MOB-2050', price: '98000 COP', availability: 'in_stock', target_countries: ['CO'], store_country: 'CO'});
    });
});
