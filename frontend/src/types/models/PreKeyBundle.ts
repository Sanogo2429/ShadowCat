// src/types/models/PreKeyBundle.ts

import { OneTimePreKey } from "./OneTimePrekey";
import { User } from "./User";

export interface PreKeyBundle {
	id: string;
	userId: string;
	identityKeyPublic: string;      // Clé publique d'identité
	signedPreKeyPublic: string;     // Pré-clé signée publique
	signedPreKeySignature: string;  // Signature
	signedPreKeyId: number;
	createdAt: string;
	expiresAt: string;
	isActive: boolean;
	user?: User;
	oneTimePreKeys?: OneTimePreKey[];
}