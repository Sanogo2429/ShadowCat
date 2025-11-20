// src/types/api/ApiResponse.ts
 
/**

* Interface générique pour toutes les réponses API

*/

export interface ApiResponse<T = any> {

    success: boolean;

    data?: T;

    message?: string;

    error?: string | ApiError;

    meta?: ApiMeta;

}
 
/**

* Interface pour les erreurs API

*/

export interface ApiError {

    code: string;

    message: string;

    details?: any;

    field?: string;

    stack?: string;

}
 
/**

* Interface pour les métadonnées de pagination

*/

export interface ApiMeta {

    page?: number;

    limit?: number;

    total?: number;

    totalPages?: number;

    hasNext?: boolean;

    hasPrevious?: boolean;

}
 
/**

* Interface pour les réponses paginées

*/

export interface PaginatedResponse<T> {

    items: T[];

    meta: ApiMeta;

}
 
/**

* Type helper pour extraire le type de données d'une ApiResponse

*/

export type ExtractData<T> = T extends ApiResponse<infer U> ? U : never;
 
/**

* Type pour les réponses de liste

*/

export interface ListResponse<T> extends ApiResponse<T[]> {

    meta: ApiMeta;

}
 
/**

* Type pour les réponses de création/mise à jour

*/

export interface MutationResponse<T> extends ApiResponse<T> {

    created?: boolean;

    updated?: boolean;

}
 
/**

* Type pour les réponses de suppression

*/

export interface DeleteResponse extends ApiResponse<void> {

    deleted: boolean;

    id?: string | number;

}
 
/**

* Type pour les réponses d'authentification

*/

export interface AuthResponse extends ApiResponse<{

    accessToken: string;

    refreshToken?: string;

    expiresIn?: number;

    user?: any;

}> {}
 
/**

* Type pour les réponses de validation

*/

export interface ValidationResponse extends ApiResponse<void> {

    errors?: ValidationError[];

}
 
/**

* Interface pour les erreurs de validation

*/

export interface ValidationError {

    field: string;

    message: string;

    code?: string;

    value?: any;

}
 