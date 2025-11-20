// src/types/models/OneTimePreKey.ts

import { PreKeyBundle } from "./PreKeyBundle";

export interface OneTimePreKey {
    id: string;
    preKeyBundleId: string;
    keyId: number;
    publicKey: string;
    isUsed: boolean;
    usedAt?: string;          // Optionnel avec ?
    createdAt: string;
    preKeyBundle?: PreKeyBundle;
}