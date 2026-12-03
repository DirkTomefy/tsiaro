import {
  addDoc, collection, onSnapshot, orderBy, query, serverTimestamp, type Unsubscribe,
} from "firebase/firestore";
import { auth, DB } from "@/services/firebase";
import type { Photo } from "@/types/tsiaro";

function refPhotos(evenementId: string) {
  return collection(DB, "evenements", evenementId, "photos");
}

/** Envoie une photo (data URL JPEG déjà compressée) dans l'événement. */
export async function envoyerPhoto(evenementId: string, image: string, auteurNom: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Utilisateur non connecté");
  await addDoc(refPhotos(evenementId), {
    auteurUid: uid,
    auteurNom,
    image,
    creeLe: serverTimestamp(),
  });
}

/** Écoute les photos d'un événement, la plus récente d'abord. Retourne le désabonnement. */
export function ecouterPhotos(evenementId: string, callback: (photos: Photo[]) => void): Unsubscribe {
  const q = query(refPhotos(evenementId), orderBy("creeLe", "desc"));
  return onSnapshot(q, (snapshot) => {
    callback(
      snapshot.docs.map((d) => ({
        id: d.id,
        // 'estimate' : une photo qu'on vient d'envoyer a déjà une date (sinon creeLe = null)
        ...(d.data({ serverTimestamps: "estimate" }) as Omit<Photo, "id">),
      }))
    );
  });
}
