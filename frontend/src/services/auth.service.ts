import { http } from '../utils/httpClient';
import { ENDPOINTS } from '../config/endpoints';
import {
    RegisterDto,
    LoginDto,
    AuthResponse,
    RefreshTokenDto
} from '../types/dto/AuthDto';
import { ApiResponse } from '../types/api/ApiResponse';
import { TOKEN_KEY, REFRESH_TOKEN_KEY, STORAGE_KEYS } from '../config/constants';
import { User } from '../types/models/User';

/**
 * Service d'authentification
 * Gère l'inscription, la connexion, et les tokens
 */
class AuthService {
    /**
     * Inscription d'un nouvel utilisateur
     */
    public async register(data: RegisterDto): Promise<AuthResponse> {
        try {
            // Valider les données avant l'envoi
            this.validateRegistrationData(data);

            // Appeler l'API
            const response = await http.post<AuthResponse>(
                ENDPOINTS.AUTH.REGISTER,
                data
            );

            if (response.success && response.data) {
                // Sauvegarder les tokens et l'utilisateur
                this.saveAuthData(response.data);
                return response.data;
            }

            throw new Error(response.message || 'Échec de l\'inscription');
        } catch (error) {
            console.error('Erreur inscription:', error);
            throw error;
        }
    }

    /**
     * Connexion utilisateur
     */
    public async login(data: LoginDto): Promise<AuthResponse> {
        try {
            const response = await http.post<AuthResponse>(
                ENDPOINTS.AUTH.LOGIN,
                data
            );

            if (response.success && response.data) {
                this.saveAuthData(response.data);
                return response.data;
            }

            throw new Error(response.message || 'Échec de la connexion');
        } catch (error) {
            console.error('Erreur connexion:', error);
            throw error;
        }
    }

    /**
     * Déconnexion
     */
    public async logout(): Promise<void> {
        try {
            // Appeler l'API pour invalider le token côté serveur
            await http.post(ENDPOINTS.AUTH.LOGOUT);
        } catch (error) {
            console.error('Erreur lors de la déconnexion API:', error);
        } finally {
            // Toujours nettoyer le stockage local
            this.clearAuthData();
        }
    }

    /**
     * Rafraîchir le token
     */
    public async refreshToken(): Promise<AuthResponse> {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

        if (!refreshToken) {
            throw new Error('Pas de refresh token disponible');
        }

        try {
            const response = await http.post<AuthResponse>(
                ENDPOINTS.AUTH.REFRESH,
                { refreshToken } as RefreshTokenDto
            );

            if (response.success && response.data) {
                this.saveAuthData(response.data);
                return response.data;
            }

            throw new Error('Échec du rafraîchissement du token');
        } catch (error) {
            this.clearAuthData();
            throw error;
        }
    }

    /**
     * Vérifier l'email
     */
    public async verifyEmail(token: string): Promise<void> {
        const response = await http.post(
            ENDPOINTS.AUTH.VERIFY_EMAIL,
            { token }
        );

        if (!response.success) {
            throw new Error(response.message || 'Échec de la vérification');
        }
    }

    /**
     * Obtenir l'utilisateur actuel depuis le localStorage
     */
    public getCurrentUser(): User | null {
        const userStr = localStorage.getItem(STORAGE_KEYS.USER);
        if (!userStr) return null;

        try {
            return JSON.parse(userStr) as User;
        } catch {
            return null;
        }
    }

    /**
     * Vérifier si l'utilisateur est connecté
     */
    public isAuthenticated(): boolean {
        const token = localStorage.getItem(TOKEN_KEY);
        const user = this.getCurrentUser();
        return !!token && !!user;
    }

    /**
     * Obtenir le token actuel
     */
    public getToken(): string | null {
        return localStorage.getItem(TOKEN_KEY);
    }

    /**
     * Valider les données d'inscription
     */
    private validateRegistrationData(data: RegisterDto): void {
        const errors: string[] = [];

        // Valider le username
        if (!data.username || data.username.length < 3) {
            errors.push('Le nom d\'utilisateur doit faire au moins 3 caractères');
        }

        // Valider l'email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            errors.push('Email invalide');
        }

        // Valider le mot de passe
        if (data.password.length < 8) {
            errors.push('Le mot de passe doit faire au moins 8 caractères');
        }

        // Vérifier que les mots de passe correspondent
        if (data.password !== data.confirmPassword) {
            errors.push('Les mots de passe ne correspondent pas');
        }

        // Valider le numéro
        if (!data.number || data.number <= 0) {
            errors.push('Numéro invalide');
        }

        // Vérifier le preKeyBundle
        if (!data.initialPreKeyBundle) {
            errors.push('Bundle de pré-clés manquant');
        }

        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }
    }

    /**
     * Sauvegarder les données d'authentification
     */
    private saveAuthData(authData: AuthResponse): void {
        localStorage.setItem(TOKEN_KEY, authData.accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, authData.refreshToken);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(authData.user));
    }

    /**
     * Effacer les données d'authentification
     */
    private clearAuthData(): void {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(STORAGE_KEYS.USER);
    }
}

// Exporter une instance unique
export const authService = new AuthService();