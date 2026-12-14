import {ORDER_STATUS_LABELS, WhatsAppOrderStatus} from '@/app/interfaces/enums';
import type {StatusPillTone} from './StatusPill';

const ORDER_STATUS_TONES: Record<WhatsAppOrderStatus, StatusPillTone> = {
    [WhatsAppOrderStatus.SENT]:      'light',
    [WhatsAppOrderStatus.CONFIRMED]: 'dark',
    [WhatsAppOrderStatus.CANCELLED]: 'muted',
};

export const orderStatusPill = (status: WhatsAppOrderStatus) => ({label: ORDER_STATUS_LABELS[status], tone: ORDER_STATUS_TONES[status]});
