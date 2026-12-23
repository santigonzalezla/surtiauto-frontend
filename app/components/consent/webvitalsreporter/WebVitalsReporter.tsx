'use client';

import {useReportWebVitals} from 'next/web-vitals';
import {trackWebVital} from '@/lib/analytics/track';

// LCP, INP, CLS… de visitas reales hacia GA4 (dimensiones metric_name y metric_rating).
// Como todo evento, solo sale de la página si el usuario aceptó la medición.
const WebVitalsReporter = () =>
{
    useReportWebVitals(trackWebVital);
    return null;
};

export default WebVitalsReporter;
