export interface User {
  id: string; // Guid en string
  username: string;
  email: string;
  createdAt: string; // ISO date string
  lastSeen: string;
  isOnline: boolean;
  preKeyBundles?: PreKeyBundle[]; // optionnel, car pas toujours chargé
  number: number;

}

// correspondond  à UserResponseDto du backend 
export interface UserResponseDto {
    id: string;
    username: string;
    email: string;
    createdAt: string; // ISO date string
    lastSeen: string;
    isOnline: boolean;
    number: number;

}
// On va devoir importer les autres types utilisés ici :
import { PreKeyBundle } from "./PreKeyBundle";

