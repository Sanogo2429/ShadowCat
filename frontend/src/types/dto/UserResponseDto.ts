/**
 * DTO pour la réponse API
 */
export interface UserResponseDto {
    id: string;
    username: string;
    email: string;
    createdAt: string;
    lastSeen: string;
    isOnline: boolean;
    number: number;
}
