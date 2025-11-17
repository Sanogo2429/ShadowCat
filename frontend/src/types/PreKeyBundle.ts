import { OneTimePreKey } from "./OneTimePreKey";
import { User } from "./user";

export interface PreKeyBundle {
    id: string;
    userId: string;
    identityKeyPublic: string;
    signedPreKeyPublic: string;
    signedPreKeySignature: string;
    signedPreKeyId: number;
    createdAt: string;
    expiresAt: string;
    isActive: boolean;
    user?: User;
    oneTimePreKeys?: OneTimePreKey[];
}
