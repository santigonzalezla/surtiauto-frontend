import * as Sentry from '@sentry/nextjs';
import {scrubEvent, SHARED_SENTRY_OPTIONS} from '@/lib/monitoring/sentry-options.util';

// Errores al pintar en el servidor (server components, route handlers)
Sentry.init({...SHARED_SENTRY_OPTIONS, beforeSend: scrubEvent});
