import { CreatePreKeyBundleDto } from "../dto/CreatePreKeyBundleDto";
import { UserResponseDto } from "../dto/UserResponseDto";

/**
 * DTO pour l'inscription
 */
export interface RegisterDto {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    number: number;
    initialPreKeyBundle: CreatePreKeyBundleDto;
}

/**
 * DTO pour la connexion
 */
export interface LoginDto {
    identifier: string;      // Email ou username
    password: string;
}

/**
 * R�ponse apr�s authentification
 */
export interface AuthResponse {
    accessToken: string;     // Token JWT
    refreshToken: string;    // Token de refresh
    expiresAt: string;       // Expiration
    user: UserResponseDto;   // Infos utilisateur
}