// src/utils/httpClient.ts

import axios from 'axios';
import { ApiResponse } from '../types/api/ApiResponse';
import { TOKEN_KEY, REFRESH_TOKEN_KEY, API_TIMEOUT } from '../config/constants';
import { ENDPOINTS } from '../config/endpoints';

/**
 * Classe HttpClient - Centralise tous les appels HTTP
 * Pattern Singleton pour avoir une seule instance
 */
class HttpClient {
    private static instance: HttpClient;
    private axiosInstance: any;

    private constructor() {
        // Créer l'instance Axios avec configuration de base
        this.axiosInstance = axios.create({
            timeout: API_TIMEOUT,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        this.setupInterceptors();
    }

    /**
     * Pattern Singleton - Obtenir l'instance unique
     */
    public static getInstance(): HttpClient {
        if (!HttpClient.instance) {
            HttpClient.instance = new HttpClient();
        }
        return HttpClient.instance;
    }

    /**
     * Configuration des intercepteurs
     */
    private setupInterceptors(): void {
        // Intercepteur de requête - Ajouter le token
        this.axiosInstance.interceptors.request.use(
            (config: any) => {
                const token = localStorage.getItem(TOKEN_KEY);
                if (token && config.headers) {
                    config.headers.Authorization = `Bearer ${token}`;
                }

                // Logger la requête en développement
                if (import.meta.env.VITE_ENV === 'development') {
                    console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
                }

                return config;
            },
            (error: any) => {
                console.error('❌ Erreur requête:', error);
                return Promise.reject(error);
            }
        );

        // Intercepteur de réponse - Gérer les erreurs
        this.axiosInstance.interceptors.response.use(
            (response: any) => {
                // Logger la réponse en développement
                if (import.meta.env.VITE_ENV === 'development') {
                    console.log(`📥 ${response?.status} ${response?.config?.url}`);
                }
                return response;
            },
            async (error: any) => {
                const originalRequest = error.config;

                // Si token expiré (401) et pas déjà réessayé
                if (error?.response?.status === 401 && !originalRequest?._retry) {
                    originalRequest._retry = true;

                    try {
                        await this.refreshToken();
                        return this.axiosInstance(originalRequest);
                    } catch (refreshError) {
                        // Rediriger vers login si refresh échoue
                        this.handleAuthError();
                        return Promise.reject(refreshError);
                    }
                }

                // Gérer les autres erreurs
                this.handleError(error);
                return Promise.reject(error);
            }
        );
    }

    /**
     * Rafraîchir le token
     */
    private async refreshToken(): Promise<void> {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
        if (!refreshToken) {
            throw new Error('No refresh token');
        }

        try {
            const response = await axios.post(ENDPOINTS.AUTH.REFRESH, {
                refreshToken
            });

            // Plusieurs façons d'accéder aux données selon la structure de l'API
            let responseData: any = null;
            
            // Cas 1: response.data existe
            if (response && 'data' in response) {
                responseData = response.data;
            }
            // Cas 2: response est directement les données
            else if (response) {
                responseData = response;
            }

            // Extraire les tokens selon la structure de votre API
            let accessToken: string | null = null;
            let newRefreshToken: string | null = null;

            // Structure 1: { data: { accessToken, refreshToken } }
            if (responseData?.data?.accessToken) {
                accessToken = responseData.data.accessToken;
                newRefreshToken = responseData.data.refreshToken || refreshToken;
            }
            // Structure 2: { accessToken, refreshToken } directement
            else if (responseData?.accessToken) {
                accessToken = responseData.accessToken;
                newRefreshToken = responseData.refreshToken || refreshToken;
            }
            // Structure 3: { token, refreshToken }
            else if (responseData?.token) {
                accessToken = responseData.token;
                newRefreshToken = responseData.refreshToken || refreshToken;
            }

            if (accessToken) {
                localStorage.setItem(TOKEN_KEY, accessToken);
                if (newRefreshToken) {
                    localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
                }
            } else {
                throw new Error('No access token in refresh response');
            }
        } catch (error) {
            console.error('Refresh token error:', error);
            throw error;
        }
    }

    /**
     * Gérer les erreurs d'authentification
     */
    private handleAuthError(): void {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        // Rediriger vers la page de connexion
        window.location.href = '/login';
    }

    /**
     * Gérer les erreurs générales
     */
    private handleError(error: any): void {
        let errorMessage = 'Une erreur est survenue';
        
        if (error?.response) {
            // Erreur de la réponse du serveur
            // Chercher le message d'erreur dans différents endroits possibles
            errorMessage = 
                error.response.data?.message ||
                error.response.data?.error?.message ||
                error.response.data?.error ||
                error.response.statusText ||
                errorMessage;
            
            console.error('Erreur serveur:', {
                status: error.response.status,
                data: error.response.data,
                headers: error.response.headers
            });
        } else if (error?.request) {
            // Pas de réponse du serveur
            console.error('Pas de réponse du serveur:', error.request);
            errorMessage = 'Serveur inaccessible';
        } else if (error?.message) {
            // Erreur avec message
            console.error('Erreur:', error.message);
            errorMessage = error.message;
        } else {
            // Erreur inconnue
            console.error('Erreur inconnue:', error);
        }

        this.showNotification(errorMessage, 'error');
    }

    /**
     * Afficher une notification (à implémenter avec votre système de notification)
     */
    private showNotification(message: string, type: 'success' | 'error' | 'info'): void {
        // TODO: Implémenter avec react-toastify ou autre
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    /**
     * Méthode pour extraire les données de la réponse de manière sûre
     */
    private extractResponseData<T>(response: any): ApiResponse<T> {
        // Cas 1: La réponse a une propriété 'data' (structure Axios standard)
        if (response && typeof response === 'object' && 'data' in response) {
            const data = response.data;
            
            // Si data a déjà la structure ApiResponse
            if (data && typeof data === 'object' && ('success' in data || 'data' in data)) {
                return data as ApiResponse<T>;
            }
            
            // Sinon, wrapper les données dans ApiResponse
            return {
                success: true,
                data: data as T,
                message: 'Success'
            } as ApiResponse<T>;
        }
        
        // Cas 2: La réponse est déjà dans le bon format ApiResponse
        if (response && typeof response === 'object' && ('success' in response || 'data' in response)) {
            return response as ApiResponse<T>;
        }
        
        // Cas 3: La réponse est directement les données
        if (response !== undefined && response !== null) {
            return {
                success: true,
                data: response as T,
                message: 'Success'
            } as ApiResponse<T>;
        }
        
        // Cas 4: Pas de données
        return {
            success: false,
            message: 'No data received'
        } as ApiResponse<T>;
    }

    /**
     * Méthode GET générique
     */
    public async get<T>(
        url: string,
        config?: any
    ): Promise<ApiResponse<T>> {
        try {
            const response = await this.axiosInstance.get(url, config);
            return this.extractResponseData<T>(response);
        } catch (error) {
            throw this.formatError(error);
        }
    }

    /**
     * Méthode POST générique
     */
    public async post<T>(
        url: string,
        data?: any,
        config?: any
    ): Promise<ApiResponse<T>> {
        try {
            const response = await this.axiosInstance.post(url, data, config);
            return this.extractResponseData<T>(response);
        } catch (error) {
            throw this.formatError(error);
        }
    }

    /**
     * Méthode PUT générique
     */
    public async put<T>(
        url: string,
        data?: any,
        config?: any
    ): Promise<ApiResponse<T>> {
        try {
            const response = await this.axiosInstance.put(url, data, config);
            return this.extractResponseData<T>(response);
        } catch (error) {
            throw this.formatError(error);
        }
    }

    /**
     * Méthode DELETE générique
     */
    public async delete<T>(
        url: string,
        config?: any
    ): Promise<ApiResponse<T>> {
        try {
            const response = await this.axiosInstance.delete(url, config);
            return this.extractResponseData<T>(response);
        } catch (error) {
            throw this.formatError(error);
        }
    }

    /**
     * Méthode PATCH générique
     */
    public async patch<T>(
        url: string,
        data?: any,
        config?: any
    ): Promise<ApiResponse<T>> {
        try {
            const response = await this.axiosInstance.patch(url, data, config);
            return this.extractResponseData<T>(response);
        } catch (error) {
            throw this.formatError(error);
        }
    }

    /**
     * Upload de fichier
     */
    public async upload<T>(
        url: string,
        formData: FormData,
        onUploadProgress?: (progressEvent: any) => void
    ): Promise<ApiResponse<T>> {
        try {
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                onUploadProgress,
            };

            const response = await this.axiosInstance.post(url, formData, config);
            return this.extractResponseData<T>(response);
        } catch (error) {
            throw this.formatError(error);
        }
    }

    /**
     * Download de fichier
     */
    public async download(
        url: string,
        config?: any
    ): Promise<Blob> {
        try {
            const response = await this.axiosInstance.get(url, {
                ...config,
                responseType: 'blob',
            });
            
            // Pour les downloads, on retourne directement le blob
            if (response && 'data' in response) {
                return response.data;
            }
            return response;
        } catch (error) {
            throw this.formatError(error);
        }
    }

    /**
     * Formater les erreurs
     */
    private formatError(error: any): Error {
        // Vérifier si c'est une erreur Axios
        if (error?.isAxiosError || (error?.response && error?.config)) {
            const message = 
                error.response?.data?.message ||
                error.response?.data?.error?.message ||
                error.response?.data?.error ||
                error.message ||
                'Une erreur est survenue';
            
            const formattedError = new Error(message);
            // Ajouter des propriétés supplémentaires si nécessaire
            (formattedError as any).statusCode = error.response?.status;
            (formattedError as any).data = error.response?.data;
            
            return formattedError;
        }
        
        if (error instanceof Error) {
            return error;
        }
        
        return new Error(String(error));
    }

    /**
     * Obtenir l'instance Axios (pour cas spéciaux)
     */
    public getAxiosInstance(): any {
        return this.axiosInstance;
    }

    /**
     * Définir le base URL dynamiquement
     */
    public setBaseURL(baseURL: string): void {
        if (this.axiosInstance?.defaults) {
            this.axiosInstance.defaults.baseURL = baseURL;
        }
    }

    /**
     * Définir un header par défaut
     */
    public setDefaultHeader(key: string, value: string): void {
        if (this.axiosInstance?.defaults?.headers?.common) {
            this.axiosInstance.defaults.headers.common[key] = value;
        }
    }

    /**
     * Supprimer un header par défaut
     */
    public removeDefaultHeader(key: string): void {
        if (this.axiosInstance?.defaults?.headers?.common) {
            delete this.axiosInstance.defaults.headers.common[key];
        }
    }
}

// Exporter une instance singleton
export const httpClient = HttpClient.getInstance();

// Exporter aussi les méthodes directement pour faciliter l'utilisation
export const http = {
    get: <T>(url: string, config?: any) =>
        httpClient.get<T>(url, config),

    post: <T>(url: string, data?: any, config?: any) =>
        httpClient.post<T>(url, data, config),

    put: <T>(url: string, data?: any, config?: any) =>
        httpClient.put<T>(url, data, config),

    delete: <T>(url: string, config?: any) =>
        httpClient.delete<T>(url, config),

    patch: <T>(url: string, data?: any, config?: any) =>
        httpClient.patch<T>(url, data, config),

    upload: <T>(url: string, formData: FormData, onUploadProgress?: (progressEvent: any) => void) =>
        httpClient.upload<T>(url, formData, onUploadProgress),

    download: (url: string, config?: any) =>
        httpClient.download(url, config),

    setBaseURL: (baseURL: string) =>
        httpClient.setBaseURL(baseURL),

    setDefaultHeader: (key: string, value: string) =>
        httpClient.setDefaultHeader(key, value),

    removeDefaultHeader: (key: string) =>
        httpClient.removeDefaultHeader(key),
};