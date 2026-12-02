// src/services/auth.ts
import { signInAnonymously, onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "./firebase";

export async function connexionAnonyme(): Promise<User> {
  const cred = await signInAnonymously(auth);
  return cred.user;
}

export function suivreUtilisateur(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}