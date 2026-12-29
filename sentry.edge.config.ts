import * as Sentry from '@sentry/nextjs';
import {scrubEvent, SHARED_SENTRY_OPTIONS} from '@/lib/monitoring/sentry-options.util';

// Errores en el runtime edge (proxy.ts cuando llegue la CSP)
Sentry.init({...SHARED_SENTRY_OPTIONS, beforeSend: scrubEvent});
