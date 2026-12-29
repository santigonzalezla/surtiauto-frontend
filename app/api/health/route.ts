import {NextResponse} from 'next/server';

// Para Uptime Kuma: sin dependencias, responde aunque la API esté caída.
// release es el commit desplegado (Vercel lo inyecta): la CI lo espera antes de lanzar los E2E.
export const dynamic = 'force-dynamic';

const RELEASE_SHA = process.env.VERCEL_GIT_COMMIT_SHA || 'local';

export function GET()
{
    return NextResponse.json({status: 'ok', release: RELEASE_SHA});
}
