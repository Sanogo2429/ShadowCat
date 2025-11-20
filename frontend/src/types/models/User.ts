// src/types/models/User.ts

import { PreKeyBundle } from "./PreKeyBundle";

/**
 * Interface représentant un utilisateur
 * @interface User
 */
export interface User {
	id: string;                    // Identifiant unique (GUID)
	username: string;              // Nom d'utilisateur
	email: string;                 // Email
	createdAt: string;             // Date création (ISO 8601)
	lastSeen: string;              // Dernière connexion
	isOnline: boolean;             // Statut en ligne
	number: number;                // Numéro de téléphone
	preKeyBundles?: PreKeyBundle[]; // Optionnel (?)
}