import {
  addDoc, collection, doc, getDocs, onSnapshot, query, serverTimestamp, where, writeBatch,
  type QueryDocumentSnapshot, type Unsubscribe,
} from "firebase/firestore";
import { auth, DB } from "@/services/firebase";
import type { Evenement, Notification, TypeNotification } from "@/types/tsiaro";

const COLLECTION = "notifications";

function lire(d: QueryDocumentSnapshot): Notification {
  // 'estimate' : une notification toute neuve a déjà une date (sinon creeLe = null)
  return { id: d.id, ...(d.data({ serverTimestamps: "estimate" }) as Omit<Notification, "id">) };
}

/**
 * Prévient le créateur d'un événement (écrit par la personne qui agit).
 * Rien n'est envoyé si c'est le créateur lui-même qui agit.
 */
export async function notifierCreateur(
  evenement: Evenement, type: TypeNotification, auteurNom: string
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || uid === evenement.createurUid) return;
  await addDoc(collection(DB, COLLECTION), {
    destinataireUid: evenement.createurUid,
    evenementId: evenement.id,
    evenementTitre: evenement.titre,
    type,
    auteurUid: uid,
    auteurNom,
    creeLe: serverTimestamp(),
    lue: false,
  });
}

/**
 * Écoute les notifications de l'utilisateur, la plus récente d'abord (tri côté client :
 * pas d'index composite à créer). `nouvelles` = notifications arrivées depuis le dernier appel.
 */
export function ecouterMesNotifications(
  uid: string,
  callback: (notifications: Notification[], nouvelles: Notification[]) => void
): Unsubscribe {
  const q = query(collection(DB, COLLECTION), where("destinataireUid", "==", uid));
  return onSnapshot(q, (snapshot) => {
    const toutes = snapshot.docs.map(lire).sort((a, b) => b.creeLe.toMillis() - a.creeLe.toMillis());
    const nouvelles = snapshot
      .docChanges()
      .filter((c) => c.type === "added")
      .map((c) => lire(c.doc));
    callback(toutes, nouvelles);
  });
}

/** Marque des notifications comme lues (un seul aller-retour réseau). */
export async function marquerLues(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const batch = writeBatch(DB);
  for (const id of ids) batch.update(doc(DB, COLLECTION, id), { lue: true });
  await batch.commit();
}

/** Supprime mes notifications liées à un événement (quand le créateur le supprime). */
export async function supprimerNotificationsEvenement(evenementId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const snap = await getDocs(
    query(collection(DB, COLLECTION), where("destinataireUid", "==", uid), where("evenementId", "==", evenementId))
  );
  const batch = writeBatch(DB);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}
