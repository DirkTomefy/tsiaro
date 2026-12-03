import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, DB } from "@/services/firebase";
import type { Participant } from "@/types/tsiaro";

function refParticipant(evenementId: string, uid: string) {
  // L'id du document = uid : un même appareil ne peut être inscrit qu'une fois
  return doc(DB, "evenements", evenementId, "participants", uid);
}

function uidCourant(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Utilisateur non connecté");
  return uid;
}

/** Inscrit l'utilisateur courant à l'événement (rejoindre deux fois = mise à jour, pas de doublon). */
export async function rejoindre(evenementId: string, nom: string, prenom: string): Promise<void> {
  await setDoc(refParticipant(evenementId, uidCourant()), {
    nom: nom.trim(),
    prenom: prenom.trim(),
    rejointLe: serverTimestamp(),
  });
}

/** Participation de l'utilisateur courant, ou null s'il n'a pas rejoint. */
export async function getMaParticipation(evenementId: string): Promise<Participant | null> {
  const snap = await getDoc(refParticipant(evenementId, uidCourant()));
  return snap.exists() ? (snap.data() as Participant) : null;
}

/** Nom affiché d'un participant : « Prénom Nom ». */
export function nomComplet(p: Pick<Participant, "nom" | "prenom">): string {
  return `${p.prenom} ${p.nom}`.trim();
}
