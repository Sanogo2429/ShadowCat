// src/config/endpoints.ts

/**
 * Configuration centralisée de tous les endpoints API
 * Facilite la maintenance et les changements d'URL
 */

// URL de base de l'API (depuis les variables d'environnement)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Endpoints organisés par domaine
 */
export const ENDPOINTS = {
    // Authentification
    AUTH: {
        LOGIN: `${API_BASE_URL}/auth/login`,
        REGISTER: `${API_BASE_URL}/auth/register`,
        REFRESH: `${API_BASE_URL}/auth/refresh`,
        LOGOUT: `${API_BASE_URL}/auth/logout`,
        VERIFY_EMAIL: `${API_BASE_URL}/auth/verify-email`,
    },

    // Utilisateurs
    USERS: {
        BASE: `${API_BASE_URL}/users`,
        BY_ID: (id: string) => `${API_BASE_URL}/users/${id}`,
        PROFILE: `${API_BASE_URL}/users/profile`,
        UPDATE: (id: string) => `${API_BASE_URL}/users/${id}`,
        DELETE: (id: string) => `${API_BASE_URL}/users/${id}`,
        SEARCH: `${API_BASE_URL}/users/search`,
        LIST: `${API_BASE_URL}/users`,
    },

    // PreKey Bundles
    PREKEYS: {
        CREATE: `${API_BASE_URL}/prekeys`,
        GET_BUNDLE: (userId: string) => `${API_BASE_URL}/prekeys/bundle/${userId}`,
        CONSUME_OTP: (userId: string) => `${API_BASE_URL}/prekeys/consume/${userId}`,
        REFRESH: (userId: string) => `${API_BASE_URL}/prekeys/refresh/${userId}`,
    },

    // Messages
    MESSAGES: {
        SEND: `${API_BASE_URL}/messages`,
        CONVERSATION: (userId: string) => `${API_BASE_URL}/messages/conversation/${userId}`,
        MARK_READ: (messageId: string) => `${API_BASE_URL}/messages/${messageId}/read`,
    },
} as const;

// Type helper pour avoir l'autocomplétion
export type EndpointKey = keyof typeof ENDPOINTS;