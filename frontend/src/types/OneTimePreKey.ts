import { PreKeyBundle } from "./PreKeyBundle";

export interface OneTimePreKey {
    id: string;
    preKeyBundleId: string;
    keyId: number;
    publicKey: string;
    isUsed: boolean;
    usedAt?: string; // date optionnelle
    createdAt: string;
    preKeyBundle?: PreKeyBundle;
}
