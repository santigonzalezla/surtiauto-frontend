# Surtiauto by Palermo · frontend

Tienda pública y panel de administración de Surtiauto (repuestos y aseo automotriz con precio por volumen y pedido por WhatsApp). Consume la API de `surtiauto-backend`.

## Stack
- Next.js 16 (App Router, React Compiler), React 19, CSS Modules y Sonner.
- TypeScript estricto, oxlint con reglas de tipos y vitest con Testing Library.
- Despliegue en Vercel Pro.

## Puesta en marcha
```bash
pnpm install
cp .env.example .env.local       # ajusta la URL de la API si no es la local
pnpm dev                         # http://localhost:3000 (la API debe correr en :5001)
```

| Script | Para qué |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm start` | Desarrollo, build y servidor de producción |
| `pnpm lint` · `pnpm typecheck` · `pnpm test` | Calidad: lo mismo que corre la CI |
| `pnpm api:types` | Regenera `app/interfaces/api.generated.ts` desde `../backend/openapi.json` (antes: `pnpm openapi:export` en el backend) |

## Estructura
```
app/
├── (store)/        tienda pública: server components con generateMetadata (el SEO es lo primero)
├── admin/          panel: client components con useFetch y AuthGuard
├── api/            health (Uptime Kuma) y revalidate (lo llama el backend al cambiar el catálogo)
├── components/     <dominio>/<nombre>/<Nombre>.tsx + .module.css
├── interfaces/     respuestas de la API, enums, ApiError y tipos generados
└── globals.css     tokens de marca (salen de las variables del Figma)
context/            AuthContext (sesión) y CartContext (carrito en localStorage)
hooks/              useFetch, useConfirm, useDebounce, usePriceTier
lib/                api.ts (fetch de servidor), notify, format, utilidades puras con sus tests
```

## Reglas clave
- **Datos:** la tienda lee con `lib/api.ts` (caché por tags `products`, `categories`, `sections`, `settings`). Los componentes cliente solo usan `useFetch`.
- **Precios:** se muestran calculados al instante con las escalas, pero el total que vale es el que cotiza el backend antes de abrir WhatsApp.
- **Errores:** siempre el `message` del catálogo del backend, por `notifyApiError` o junto al campo (`VAL_001`). Nunca un error crudo.
- **Sesión:** el access token vive en memoria. El refresh va en una cookie httpOnly que JavaScript nunca toca.
- **Estilo:** llaves Allman, nombres completos en inglés, y textos en español tuteando y en sentence case. Colores solo con `var(--token)`.

Las convenciones completas están en las skills del proyecto (`.claude/skills/frontend-*`).

## Variables de entorno
Ver `.env.example`. En Vercel, `NEXT_PUBLIC_API_BASE_URL` es obligatoria y con https; si falta, el build se detiene. `REVALIDATE_SECRET` debe ser igual al del backend.

## Estado
- Hecho: base (tokens, fuentes, layout, sesión, carrito, escalas, errores, toasts, health, revalidación y headers de seguridad).
- Siguiente: componentes del Figma, páginas de la tienda, SEO, panel, consentimiento y medición.
