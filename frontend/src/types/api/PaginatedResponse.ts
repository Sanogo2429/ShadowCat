// src/types/api/PaginatedResponse.ts

/**
 * Métadonnées de pagination
 */
export interface PaginationMeta {
    currentPage: number;     // Page actuelle (commence à 1)
    pageSize: number;        // Nombre d'items par page
    totalItems: number;      // Total d'items
    totalPages: number;      // Total de pages
    hasNext: boolean;        // A une page suivante ?
    hasPrevious: boolean;    // A une page précédente ?
}

/**
 * Réponse paginée générique
 */
export interface PaginatedResponse<T> {
    items: T[];              // Liste des éléments
    meta: PaginationMeta;    // Infos de pagination
}

/**
 * Paramètres de requête pour pagination
 */
export interface PaginationParams {
    page?: number;           // Par défaut: 1
    pageSize?: number;       // Par défaut: 10
    sortBy?: string;         // Champ de tri
    sortDirection?: 'asc' | 'desc';
    search?: string;         // Recherche
}