// src/services/auth.ts
// Connexion par email + mot de passe (Firebase Auth). Le même compte marche sur tous les appareils,
// contrairement à la connexion anonyme qui était liée au navigateur.
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { auth } from "./firebase";

export async function connexion(email: string, motDePasse: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), motDePasse);
  return cred.user;
}

export async function inscription(email: string, motDePasse: string): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), motDePasse);
  return cred.user;
}

export async function deconnexion(): Promise<void> {
  await signOut(auth);
}

export async function envoyerReinitialisation(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export function suivreUtilisateur(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Attend que Firebase ait relu la session gardée par le navigateur (une seule fois au démarrage).
 * Avant ça, auth.currentUser vaut null même si l'utilisateur est connecté.
 */
export async function utilisateurConnecte(): Promise<User | null> {
  await auth.authStateReady();
  return auth.currentUser;
}

/** Message lisible pour les erreurs Firebase Auth les plus courantes. */
export function messageErreurAuth(e: unknown): string {
  const code = (e as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email ou mot de passe incorrect.";
    case "auth/email-already-in-use":
      return "Un compte existe déjà avec cet email. Connectez-vous.";
    case "auth/invalid-email":
      return "Adresse email invalide.";
    case "auth/weak-password":
      return "Mot de passe trop court (6 caractères minimum).";
    case "auth/too-many-requests":
      return "Trop d'essais. Réessayez dans quelques minutes.";
    case "auth/network-request-failed":
      return "Pas de connexion internet.";
    case "auth/operation-not-allowed":
      return "La connexion par email n'est pas activée dans Firebase.";
    default:
      return "Une erreur est survenue. Réessayez.";
  }
}
