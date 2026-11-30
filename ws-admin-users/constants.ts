export const SERVICE_NAME = 'ws-admin-users';
export const DEFAULT_ACCESS_TOKEN_EXPIRY = '15m';
export const DEFAULT_REFRESH_TOKEN_EXPIRY = '7d';
export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_MAX_LENGTH = 64;
export const USER_STATUS = {
    ACTIVE: 'active',
    BLOCKED: 'blocked'
} as const;
