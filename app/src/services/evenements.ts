import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { auth, DB } from "@/services/firebase";
import type { Evenement, NouvelleEvenement } from "@/types/tsiaro";
const COLLECTION = "evenements";

export type EvenementAvecId = Evenement & { id: string };

export async function creerEvenement(data: NouvelleEvenement): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("Utilisateur non connecté");
  }

  const ref = await addDoc(collection(DB, COLLECTION), {
    titre: data.titre.trim(),
    type: data.type,
    description: data.description.trim(),
    lieu: data.lieu.trim(),
    createurNom: data.nomUser.trim(),
    date: Timestamp.fromDate(new Date(`${data.date}T00:00:00`)),
    createurUid: user.uid, 
    creeLe: serverTimestamp(),
  });

  return ref.id;
}


export async function getEvenement(id: string): Promise<EvenementAvecId | null> {
  const snap = await getDoc(doc(DB, COLLECTION, id));
  if (!snap.exists()) {
    return null;
  }
  return { id: snap.id, ...(snap.data() as Evenement) };
}



export function ecouterMesEvenements(
  uid: string,
  callback: (evenements: EvenementAvecId[]) => void
): Unsubscribe {
  const q = query(
    collection(DB, COLLECTION),
    where("createurUid", "==", uid)
  );

  return onSnapshot(q, (snapshot) => {
    const evenements = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Evenement),
    }));
    callback(evenements);
  });
}