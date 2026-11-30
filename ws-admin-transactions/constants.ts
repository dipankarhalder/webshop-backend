export const SERVICE_NAME = 'ws-admin-transactions';
export const DEFAULT_CURRENCY = 'USD';
export const DEFAULT_ITEM_TYPE = 'item';
export const DEFAULT_PAYMENT_METHOD = 'internal_16_digit';
export const CARD_NUMBER_REGEX = /^\d{16}$/;
export const CARD_NUMBER_LENGTH = 16;
export const PAYMENT_STATUS = {
    INITIATED: 'initiated',
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REFUNDED: 'refunded'
} as const;
