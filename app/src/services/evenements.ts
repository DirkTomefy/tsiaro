// src/services/evenements.ts
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import type { Evenement, NouvelEvenement } from "@/types/tsiaro";

const COLLECTION = "evenements";

export type EvenementAvecId = Evenement & { id: string };

/**
 * Crée un événement pour l'utilisateur connecté.
 * Retourne l'id du document créé.
 */
export async function creerEvenement(data: NouvelEvenement): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("Utilisateur non connecté");
  }

  const ref = await addDoc(collection(db, COLLECTION), {
    titre: data.titre.trim(),
    type: data.type,
    description: data.description.trim(),
    createurNom: data.createurNom.trim(),
    date: Timestamp.fromDate(data.date),
    createurUid: user.uid, // obligatoire pour la règle de création
    creeLe: serverTimestamp(),
  });

  return ref.id;
}

/**
 * Lit un événement par son id. Retourne null s'il n'existe pas.
 */
export async function getEvenement(id: string): Promise<EvenementAvecId | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) {
    return null;
  }
  return { id: snap.id, ...(snap.data() as Evenement) };
}