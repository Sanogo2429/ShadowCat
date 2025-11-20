import { useState, useEffect, useCallback, useContext } from 'react';
import { authService } from '../services/auth.service';
import { User } from '../types/models/User';
import { LoginDto, RegisterDto, AuthResponse } from '../types/dto/AuthDto';

/**
 * État de l'authentification
 */
interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
}

/**
 * Hook personnalisé pour l'authentification
 * Gère l'état de connexion et les opérations d'auth
 */
export const useAuth = () => {
    // État local
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
        error: null,
    });

    /**
     * Initialiser l'état d'auth au chargement
     */
    useEffect(() => {
        const initAuth = () => {
            try {
                const user = authService.getCurrentUser();
                const isAuthenticated = authService.isAuthenticated();

                setAuthState({
                    user,
                    isAuthenticated,
                    isLoading: false,
                    error: null,
                });
            } catch (error) {
                setAuthState(prev => ({
                    ...prev,
                    isLoading: false,
                    error: 'Erreur d\'initialisation',
                }));
            }
        };

        initAuth();
    }, []);

    /**
     * Fonction de connexion
     */
    const login = useCallback(async (credentials: LoginDto) => {
        setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            const response = await authService.login(credentials);

            setAuthState({
                user: response.user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            });

            return response;
        } catch (error: any) {
            setAuthState(prev => ({
                ...prev,
                isLoading: false,
                error: error.message || 'Erreur de connexion',
            }));
            throw error;
        }
    }, []);

    /**
     * Fonction d'inscription
     */
    const register = useCallback(async (data: RegisterDto) => {
        setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            const response = await authService.register(data);

            setAuthState({
                user: response.user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            });

            return response;
        } catch (error: any) {
            setAuthState(prev => ({
                ...prev,
                isLoading: false,
                error: error.message || 'Erreur d\'inscription',
            }));
            throw error;
        }
    }, []);

    /**
     * Fonction de déconnexion
     */
    const logout = useCallback(async () => {
        setAuthState(prev => ({ ...prev, isLoading: true }));

        try {
            await authService.logout();

            setAuthState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
            });
        } catch (error: any) {
            // Même en cas d'erreur, on déconnecte localement
            setAuthState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
                error: error.message,
            });
        }
    }, []);

    /**
     * Rafraîchir les données utilisateur
     */
    const refreshUser = useCallback(async () => {
        if (!authState.isAuthenticated) return;

        try {
            const user = authService.getCurrentUser();
            setAuthState(prev => ({ ...prev, user }));
        } catch (error: any) {
            console.error('Erreur rafraîchissement utilisateur:', error);
        }
    }, [authState.isAuthenticated]);

    /**
     * Vérifier le token et le rafraîchir si nécessaire
     */
    const checkAuth = useCallback(async () => {
        try {
            if (authService.isAuthenticated()) {
                // TODO: Vérifier l'expiration du token
                // Si expiré, tenter de rafraîchir
                await authService.refreshToken();
                await refreshUser();
            }
        } catch (error) {
            // Si le refresh échoue, déconnecter
            await logout();
        }
    }, [refreshUser, logout]);

    return {
        // État
        user: authState.user,
        isAuthenticated: authState.isAuthenticated,
        isLoading: authState.isLoading,
        error: authState.error,

        // Actions
        login,
        register,
        logout,
        refreshUser,
        checkAuth,
    };
};