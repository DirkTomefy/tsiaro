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

/**
 * Un seul formulaire : on essaie de se connecter, et si le compte n'existe pas on le crée.
 * Firebase répond « invalid-credential » aussi bien pour un compte absent que pour un mauvais
 * mot de passe (protection contre l'énumération des emails) : on tente donc la création,
 * et « email-already-in-use » veut alors dire que le mot de passe était faux.
 */
export async function connexionOuInscription(
  email: string, motDePasse: string
): Promise<{ user: User; nouveau: boolean }> {
  try {
    return { user: await connexion(email, motDePasse), nouveau: false };
  } catch (e) {
    const code = (e as { code?: string })?.code;
    if (code !== "auth/invalid-credential" && code !== "auth/user-not-found") throw e;
  }
  try {
    return { user: await inscription(email, motDePasse), nouveau: true };
  } catch (e) {
    if ((e as { code?: string })?.code === "auth/email-already-in-use") {
      throw Object.assign(new Error("Mot de passe incorrect"), { code: "auth/wrong-password" });
    }
    throw e;
  }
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
      return "Mot de passe incorrect pour cet email.";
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
