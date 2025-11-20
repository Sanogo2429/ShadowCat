export interface CreatePreKeyBundleDto {
    identityKeyPublic: string;
    signedPreKeyPublic: string;
    signedPreKeySignature: string;
    signedPreKeyId: number;
    oneTimePreKeys: {
        keyId: number;
        publicKey: string;
    }[];
}