/**
 * Implémentation simplifiée du protocole Signal
 * Pour l'éducation - En production, utiliser libsignal-protocol-javascript
 */

import { CreatePreKeyBundleDto } from '../types/dto/CreatePreKeyBundleDto';

/**
 * Classe pour générer et gérer les clés Signal
 */
export class SignalProtocol {
    /**
     * Générer une paire de clés (publique/privée)
     * ATTENTION: Ceci est une implémentation simplifiée
     * En production, utiliser une vraie bibliothèque crypto
     */
    private static async generateKeyPair(): Promise<{
        publicKey: string;
        privateKey: string;
    }> {
        // Utiliser Web Crypto API
        const keyPair = await crypto.subtle.generateKey(
            {
                name: "ECDH",
                namedCurve: "P-256",
            },
            true,
            ["deriveKey", "deriveBits"]
        );

        // Exporter les clés
        const publicKey = await crypto.subtle.exportKey(
            "spki",
            keyPair.publicKey
        );
        const privateKey = await crypto.subtle.exportKey(
            "pkcs8",
            keyPair.privateKey
        );

        // Convertir en base64
        return {
            publicKey: this.arrayBufferToBase64(publicKey),
            privateKey: this.arrayBufferToBase64(privateKey),
        };
    }

    /**
     * Générer une clé d'identité
     */
    public static async generateIdentityKey(): Promise<{
        publicKey: string;
        privateKey: string;
    }> {
        return this.generateKeyPair();
    }

    /**
     * Générer une pré-clé signée
     */
    public static async generateSignedPreKey(
        identityPrivateKey: string,
        keyId: number
    ): Promise<{
        keyId: number;
        publicKey: string;
        privateKey: string;
        signature: string;
    }> {
        const keyPair = await this.generateKeyPair();

        // Signer la clé publique avec la clé d'identité
        const signature = await this.signData(
            keyPair.publicKey,
            identityPrivateKey
        );

        return {
            keyId,
            publicKey: keyPair.publicKey,
            privateKey: keyPair.privateKey,
            signature,
        };
    }

    /**
     * Générer des pré-clés à usage unique
     */
    public static async generateOneTimePreKeys(
        startId: number,
        count: number
    ): Promise<Array<{
        keyId: number;
        publicKey: string;
        privateKey: string;
    }>> {
        const keys: Array<{
            keyId: number;
            publicKey: string;
            privateKey: string;
        }> = [];

        for (let i = 0; i < count; i++) {
            const keyPair = await this.generateKeyPair();
            keys.push({
                keyId: startId + i,
                publicKey: keyPair.publicKey,
                privateKey: keyPair.privateKey,
            });
        }

        return keys;
    }

    /**
     * Créer un bundle de pré-clés complet pour l'inscription
     */
    public static async createInitialPreKeyBundle(): Promise<{
        bundle: CreatePreKeyBundleDto;
        privateKeys: {
            identityKey: string;
            signedPreKey: string;
            oneTimePreKeys: Array<{ keyId: number; privateKey: string; }>;
        };
    }> {
        // Générer la clé d'identité
        const identityKey = await this.generateIdentityKey();

        // Générer la pré-clé signée
        const signedPreKey = await this.generateSignedPreKey(
            identityKey.privateKey,
            1 // ID de la première pré-clé signée
        );

        // Générer 100 pré-clés à usage unique
        const oneTimePreKeys = await this.generateOneTimePreKeys(1, 100);

        // Créer le bundle pour l'API
        const bundle: CreatePreKeyBundleDto = {
            identityKeyPublic: identityKey.publicKey,
            signedPreKeyPublic: signedPreKey.publicKey,
            signedPreKeySignature: signedPreKey.signature,
            signedPreKeyId: signedPreKey.keyId,
            oneTimePreKeys: oneTimePreKeys.map(key => ({
                keyId: key.keyId,
                publicKey: key.publicKey,
            })),
        };

        // Retourner le bundle et les clés privées (à stocker de manière sécurisée)
        return {
            bundle,
            privateKeys: {
                identityKey: identityKey.privateKey,
                signedPreKey: signedPreKey.privateKey,
                oneTimePreKeys: oneTimePreKeys.map(key => ({
                    keyId: key.keyId,
                    privateKey: key.privateKey,
                })),
            },
        };
    }

    /**
     * Signer des données (simplifié)
     */
    private static async signData(
        data: string,
        privateKey: string
    ): Promise<string> {
        // Convertir les données
        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(data);

        // Importer la clé privée
        const key = await crypto.subtle.importKey(
            "pkcs8",
            this.base64ToArrayBuffer(privateKey),
            {
                name: "ECDSA",
                namedCurve: "P-256",
            },
            false,
            ["sign"]
        );

        // Signer
        const signature = await crypto.subtle.sign(
            {
                name: "ECDSA",
                hash: "SHA-256",
            },
            key,
            dataBuffer
        );

        return this.arrayBufferToBase64(signature);
    }

    /**
     * Convertir ArrayBuffer en base64
     */
    private static arrayBufferToBase64(buffer: ArrayBuffer): string {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        bytes.forEach(byte => binary += String.fromCharCode(byte));
        return btoa(binary);
    }

    /**
     * Convertir base64 en ArrayBuffer
     */
    private static base64ToArrayBuffer(base64: string): ArrayBuffer {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes.buffer;
    }

    /**
     * Stocker les clés de manière sécurisée
     * ATTENTION: En production, utiliser un stockage sécurisé
     */
    public static async storePrivateKeys(privateKeys: any): Promise<void> {
        // En développement: localStorage (PAS SÉCURISÉ)
        // En production: utiliser IndexedDB avec chiffrement ou un module sécurisé

        if (import.meta.env.VITE_API_URL === 'development') {
            console.warn('⚠️ Stockage des clés en localStorage - NON SÉCURISÉ');
            localStorage.setItem('signal_private_keys', JSON.stringify(privateKeys));
        } else {
            // TODO: Implémenter un stockage sécurisé
            throw new Error('Stockage sécurisé non implémenté');
        }
    }

    /**
     * Récupérer les clés privées
     */
    public static getPrivateKeys(): any {
        const keys = localStorage.getItem('signal_private_keys');
        return keys ? JSON.parse(keys) : null;
    }
}

/**
 * Helper pour l'inscription avec génération des clés
 */
export async function generateRegistrationKeys(): Promise<{
    bundle: CreatePreKeyBundleDto;
    privateKeys: any;
}> {
    console.log('🔑 Génération des clés Signal...');

    const result = await SignalProtocol.createInitialPreKeyBundle();

    // Stocker les clés privées localement
    await SignalProtocol.storePrivateKeys(result.privateKeys);

    console.log('✅ Clés générées avec succès');

    return result;
}
