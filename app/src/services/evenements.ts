import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { auth, DB } from "@/services/firebase";
import type { Evenement, NouvelleEvenement } from "@/types/tsiaro";
import { supprimerNotificationsEvenement } from "@/services/notifications";
const COLLECTION = "evenements";

type EvenementFirestore = Omit<Evenement, "id">;

/** Champs modifiables d'un événement, à partir des valeurs du formulaire. */
function champsEvenement(data: NouvelleEvenement) {
  return {
    titre: data.titre.trim(),
    type: data.type,
    description: data.description.trim(),
    lieu: data.lieu.trim(),
    createurNom: data.nomUser.trim(),
    date: Timestamp.fromDate(new Date(`${data.date}T00:00:00`)),
  };
}

/**
 * Crée l'événement ET inscrit le créateur comme participant, dans un seul batch :
 * les deux écritures réussissent ensemble ou échouent ensemble.
 */
export async function creerEvenement(data: NouvelleEvenement): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("Utilisateur non connecté");
  }

  const ref = doc(collection(DB, COLLECTION)); // id généré côté client, avant l'écriture
  const batch = writeBatch(DB);
  batch.set(ref, {
    ...champsEvenement(data),
    createurUid: user.uid,
    creeLe: serverTimestamp(),
  });
  batch.set(doc(DB, COLLECTION, ref.id, "participants", user.uid), {
    nom: data.nomUser.trim(),
    prenom: "",
    rejointLe: serverTimestamp(),
  });
  await batch.commit();

  return ref.id;
}

/** Modifie un événement. Réservé au créateur (vérifié aussi par firestore.rules). */
export async function modifierEvenement(id: string, data: NouvelleEvenement): Promise<void> {
  await updateDoc(doc(DB, COLLECTION, id), champsEvenement(data));
}


/**
 * Supprime un événement. Réservé au créateur (vérifié aussi par firestore.rules).
 * Firestore ne supprime pas les sous-collections avec le document : on efface d'abord
 * les photos et les participants, par lots de 400 (un batch accepte 500 écritures max).
 */
export async function supprimerEvenement(id: string): Promise<void> {
  for (const sousCollection of ["photos", "participants"]) {
    const snap = await getDocs(collection(DB, COLLECTION, id, sousCollection));
    for (let i = 0; i < snap.docs.length; i += 400) {
      const batch = writeBatch(DB);
      snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  }
  await supprimerNotificationsEvenement(id);
  const batch = writeBatch(DB);
  batch.delete(doc(DB, COLLECTION, id));
  await batch.commit();
}

export async function getEvenement(id: string): Promise<Evenement | null> {
  const snap = await getDoc(doc(DB, COLLECTION, id));
  if (!snap.exists()) {
    return null;
  }
  return { id: snap.id, ...(snap.data() as EvenementFirestore) };
}



export function ecouterMesEvenements(
  uid: string,
  callback: (evenements: Evenement[], depuisCache: boolean) => void,
  enErreur: (erreur: Error) => void
): Unsubscribe {
  const q = query(
    collection(DB, COLLECTION),
    where("createurUid", "==", uid)
  );

  return onSnapshot(q, { includeMetadataChanges: true }, (snapshot) => {
    const evenements = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as EvenementFirestore),
    }));
    callback(evenements, snapshot.metadata.fromCache);
  }, enErreur);
}
