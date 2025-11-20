import { http } from '../utils/httpClient';
import { ENDPOINTS } from '../config/endpoints';
import {
    User
} from '../types/models/User';
import {
    UserResponseDto
} from '../types/dto/UserResponseDto';

import {
    PaginatedResponse,
    PaginationParams
} from '../types/api/PaginatedResponse';
import { ApiResponse } from '../types/api/ApiResponse';
import { CreateUserDto } from '../types/dto/CreateUserDto';
import { UpdateUserDto } from '../types/dto/UpdateUserDto';

/**
 * Service pour g�rer les utilisateurs
 */
class UserService {
    /**
     * R�cup�rer un utilisateur par ID
     */
    public async getUserById(id: string): Promise<User> {
        const response = await http.get<User>(
            ENDPOINTS.USERS.BY_ID(id)
        );

        if (response.success && response.data) {
            return response.data;
        }

        throw new Error('Utilisateur non trouv�');
    }

    /**
     * R�cup�rer le profil de l'utilisateur connect�
     */
    public async getCurrentUserProfile(): Promise<User> {
        const response = await http.get<User>(
            ENDPOINTS.USERS.PROFILE
        );

        if (response.success && response.data) {
            return response.data;
        }

        throw new Error('Profil non trouv�');
    }

    /**
     * R�cup�rer une liste pagin�e d'utilisateurs
     */
    public async getUsers(
        params: PaginationParams = {}
    ): Promise<PaginatedResponse<UserResponseDto>> {
        // Construire les param�tres de requ�te
        const queryParams = new URLSearchParams();

        if (params.page) queryParams.append('page', params.page.toString());
        if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
        if (params.sortBy) queryParams.append('sortBy', params.sortBy);
        if (params.sortDirection) queryParams.append('sortDirection', params.sortDirection);
        if (params.search) queryParams.append('search', params.search);

        const response = await http.get<PaginatedResponse<UserResponseDto>>(
            `${ENDPOINTS.USERS.LIST}?${queryParams.toString()}`
        );

        if (response.success && response.data) {
            return response.data;
        }

        throw new Error('Impossible de r�cup�rer les utilisateurs');
    }

    /**
     * Rechercher des utilisateurs
     */
    public async searchUsers(query: string): Promise<UserResponseDto[]> {
        const response = await http.get<UserResponseDto[]>(
            ENDPOINTS.USERS.SEARCH,
            { params: { q: query } }
        );

        if (response.success && response.data) {
            return response.data;
        }

        return [];
    }

    /**
     * Cr�er un nouvel utilisateur (admin)
     */
    public async createUser(data: CreateUserDto): Promise<User> {
        const response = await http.post<User>(
            ENDPOINTS.USERS.BASE,
            data
        );

        if (response.success && response.data) {
            return response.data;
        }

        throw new Error('�chec de la cr�ation de l\'utilisateur');
    }

    /**
     * Mettre � jour un utilisateur
     */
    public async updateUser(
        id: string,
        data: UpdateUserDto
    ): Promise<User> {
        const response = await http.put<User>(
            ENDPOINTS.USERS.UPDATE(id),
            data
        );

        if (response.success && response.data) {
            return response.data;
        }

        throw new Error('�chec de la mise � jour');
    }

    /**
     * Supprimer un utilisateur
     */
    public async deleteUser(id: string): Promise<void> {
        const response = await http.delete(
            ENDPOINTS.USERS.DELETE(id)
        );

        if (!response.success) {
            throw new Error('�chec de la suppression');
        }
    }

    /**
     * Mettre � jour le statut en ligne
     */
    public async updateOnlineStatus(isOnline: boolean): Promise<void> {
        const user = this.getCurrentUserId();
        if (!user) return;

        await this.updateUser(user, {
            isOnline,
            lastSeen: new Date().toISOString()
        });
    }

    /**
     * Helper pour obtenir l'ID de l'utilisateur actuel
     */
    private getCurrentUserId(): string | null {
        const userStr = localStorage.getItem('current_user');
        if (!userStr) return null;

        try {
            const user = JSON.parse(userStr) as User;
            return user.id;
        } catch {
            return null;
        }
    }
}

// Exporter une instance unique
export const userService = new UserService();
