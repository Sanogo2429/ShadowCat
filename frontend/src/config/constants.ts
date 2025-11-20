/**
 * Constantes utilisées dans toute l'application
 */

// Pagination
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;
export const DEFAULT_PAGE = 1;

// Tokens
export const TOKEN_KEY = 'access_token';
export const REFRESH_TOKEN_KEY = 'refresh_token';
export const TOKEN_EXPIRY_BUFFER = 5 * 60 * 1000; // 5 minutes avant expiration

// Cryptographie Signal
export const MAX_ONETIME_PREKEYS = 100;
export const PREKEY_BATCH_SIZE = 10;
export const SIGNED_PREKEY_ROTATION_DAYS = 30;

// Validation
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;
export const PASSWORD_MIN_LENGTH = 8;

// Messages
export const MESSAGE_MAX_LENGTH = 5000;
export const TYPING_INDICATOR_DURATION = 3000; // ms

// API
export const API_TIMEOUT = 30000; // 30 secondes
export const MAX_RETRY_ATTEMPTS = 3;

// LocalStorage Keys
export const STORAGE_KEYS = {
    USER: 'current_user',
    THEME: 'app_theme',
    LANGUAGE: 'app_language',
} as const;
