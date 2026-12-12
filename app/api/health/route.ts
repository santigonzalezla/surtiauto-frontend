import {NextResponse} from 'next/server';

// Para Uptime Kuma: sin dependencias, responde aunque la API esté caída
export const dynamic = 'force-dynamic';

export function GET()
{
    return NextResponse.json({status: 'ok'});
}
