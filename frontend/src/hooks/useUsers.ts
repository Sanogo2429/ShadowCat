// src/hooks/useUsers.ts

import { useState, useEffect, useCallback } from 'react';
import { userService } from '../services/userService';
import { User } from '../types/models/User';
import {  UserResponseDto } from '../types/dto/UserResponseDto';
import { PaginatedResponse, PaginationParams } from '../types/api/PaginatedResponse';

/**
 * Hook pour g�rer la liste des utilisateurs avec pagination
 */
export const useUsers = (initialParams?: PaginationParams) => {
    // �tat pour les donn�es pagin�es
    const [data, setData] = useState<PaginatedResponse<UserResponseDto>>({
        items: [],
        meta: {
            currentPage: 1,
            pageSize: 10,
            totalItems: 0,
            totalPages: 0,
            hasNext: false,
            hasPrevious: false,
        },
    });

    // �tat de chargement et erreurs
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Param�tres de pagination
    const [params, setParams] = useState<PaginationParams>(
        initialParams || { page: 1, pageSize: 10 }
    );

    /**
     * Charger les utilisateurs
     */
    const fetchUsers = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await userService.getUsers(params);
            setData(response);
        } catch (error: any) {
            setError(error.message || 'Erreur de chargement');
            console.error('Erreur chargement utilisateurs:', error);
        } finally {
            setIsLoading(false);
        }
    }, [params]);

    // Charger les donn�es au montage et quand les params changent
    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    /**
     * Aller � une page sp�cifique
     */
    const goToPage = useCallback((page: number) => {
        setParams(prev => ({ ...prev, page }));
    }, []);

    /**
     * Page suivante
     */
    const nextPage = useCallback(() => {
        if (data.meta.hasNext) {
            goToPage(data.meta.currentPage + 1);
        }
    }, [data.meta, goToPage]);

    /**
     * Page pr�c�dente
     */
    const previousPage = useCallback(() => {
        if (data.meta.hasPrevious) {
            goToPage(data.meta.currentPage - 1);
        }
    }, [data.meta, goToPage]);

    /**
     * Changer la taille de page
     */
    const changePageSize = useCallback((pageSize: number) => {
        setParams(prev => ({ ...prev, pageSize, page: 1 }));
    }, []);

    /**
     * Trier les r�sultats
     */
    const sort = useCallback((sortBy: string, sortDirection: 'asc' | 'desc' = 'asc') => {
        setParams(prev => ({ ...prev, sortBy, sortDirection, page: 1 }));
    }, []);

    /**
     * Rechercher
     */
    const search = useCallback((searchTerm: string) => {
        setParams(prev => ({ ...prev, search: searchTerm, page: 1 }));
    }, []);

    /**
     * Rafra�chir les donn�es
     */
    const refresh = useCallback(() => {
        fetchUsers();
    }, [fetchUsers]);

    return {
        // Donn�es
        users: data.items,
        meta: data.meta,

        // �tat
        isLoading,
        error,

        // Pagination
        currentPage: data.meta.currentPage,
        totalPages: data.meta.totalPages,
        hasNext: data.meta.hasNext,
        hasPrevious: data.meta.hasPrevious,

        // Actions
        goToPage,
        nextPage,
        previousPage,
        changePageSize,
        sort,
        search,
        refresh,
    };
};

/**
 * Hook pour un utilisateur sp�cifique
 */
export const useUser = (userId: string) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchUser = async () => {
            if (!userId) {
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                const userData = await userService.getUserById(userId);
                setUser(userData);
                setError(null);
            } catch (error: any) {
                setError(error.message || 'Erreur de chargement');
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUser();
    }, [userId]);

    return {
        user,
        isLoading,
        error,
    };
};

/**
 * Hook pour la recherche d'utilisateurs
 */
export const useUserSearch = () => {
    const [results, setResults] = useState<UserResponseDto[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);

    const searchUsers = useCallback(async (query: string) => {
        if (!query || query.trim().length < 2) {
            setResults([]);
            return;
        }

        setIsSearching(true);
        setSearchError(null);

        try {
            const users = await userService.searchUsers(query);
            setResults(users);
        } catch (error: any) {
            setSearchError(error.message || 'Erreur de recherche');
            setResults([]);
        } finally {
            setIsSearching(false);
        }
    }, []);

    const clearSearch = useCallback(() => {
        setResults([]);
        setSearchError(null);
    }, []);

    return {
        results,
        isSearching,
        searchError,
        searchUsers,
        clearSearch,
    };
};