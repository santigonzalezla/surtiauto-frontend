import {timingSafeEqual} from 'node:crypto';
import {revalidateTag} from 'next/cache';
import {NextResponse, type NextRequest} from 'next/server';
import type {CacheTag} from '@/lib/api';

// El backend (RevalidationService) llama aquí al cambiar el catálogo, con el secreto compartido
const ALLOWED_TAGS: CacheTag[] = ['products', 'categories', 'sections', 'settings'];

const isValidSecret = (receivedSecret: string | null): boolean =>
{
    const expectedSecret = process.env.REVALIDATE_SECRET;
    if (!expectedSecret || !receivedSecret) return false;

    const expectedBuffer = Buffer.from(expectedSecret);
    const receivedBuffer = Buffer.from(receivedSecret);
    return expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer);
};

export async function POST(request: NextRequest)
{
    if (!isValidSecret(request.headers.get('x-revalidate-secret')))
        return NextResponse.json({code: 'AUTH_003', message: 'No autorizado.'}, {status: 401});

    const {tags} = await request.json().catch(() => ({tags: []})) as {tags?: unknown[]};
    const validTags = ALLOWED_TAGS.filter(allowedTag => Array.isArray(tags) && tags.includes(allowedTag));

    validTags.forEach(validTag => revalidateTag(validTag, 'max'));

    return NextResponse.json({revalidated: validTags});
}
