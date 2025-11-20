import { useState } from 'react';
import { useAuthContext } from '../contexts/AuthContext';
import { generateRegistrationKeys } from '../algorithms/signal';
import { RegisterDto } from '../types/dto/AuthDto';

export const useRegistration = () => {
    const { register } = useAuthContext();
    const [isGeneratingKeys, setIsGeneratingKeys] = useState(false);

    const handleRegistration = async (
        username: string,
        email: string,
        password: string,
        confirmPassword: string,
        number: number
    ) => {
        try {
            // 1. G�n�rer les cl�s Signal
            setIsGeneratingKeys(true);
            const { bundle } = await generateRegistrationKeys();
            setIsGeneratingKeys(false);

            // 2. Cr�er le DTO d'inscription
            const registerData: RegisterDto = {
                username,
                email,
                password,
                confirmPassword,
                number,
                initialPreKeyBundle: bundle,
            };

            // 3. Appeler le service d'inscription
            await register(registerData);

            return { success: true };
        } catch (error: any) {
            return {
                success: false,
                error: error.message || 'Erreur inscription'
            };
        }
    };

    return {
        handleRegistration,
        isGeneratingKeys,
    };
};
