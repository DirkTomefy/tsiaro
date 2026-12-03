import { computed, ref } from 'vue';
import { onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import type { Unsubscribe } from 'firebase/firestore';
import { ecouterPhotos } from '@/services/photos';
import type { Photo, PhotosDePersonne } from '@/types/tsiaro';

/** Photos d'un événement en temps réel, et leur regroupement par personne. */
export function usePhotos(evenementId: string) {
  const photos = ref<Photo[]>([]);
  const chargement = ref(true);
  let desabonner: Unsubscribe | null = null;

  // Page Ionic gardée en cache : abonnement à l'entrée de la vue, désabonnement à la sortie
  onIonViewWillEnter(() => {
    if (desabonner) return;
    desabonner = ecouterPhotos(evenementId, (liste) => {
      photos.value = liste;
      chargement.value = false;
    });
  });

  onIonViewWillLeave(() => {
    desabonner?.();
    desabonner = null;
  });

  /** Une entrée par auteur (ordre alphabétique), ses photos de la plus récente à la plus ancienne. */
  const photosParPersonne = computed<PhotosDePersonne[]>(() => {
    const groupes = new Map<string, PhotosDePersonne>();
    for (const photo of photos.value) {
      const groupe = groupes.get(photo.auteurUid)
        ?? { auteurUid: photo.auteurUid, auteurNom: photo.auteurNom, photos: [] };
      groupe.photos.push(photo);
      groupes.set(photo.auteurUid, groupe);
    }
    return [...groupes.values()].sort((a, b) => a.auteurNom.localeCompare(b.auteurNom, 'fr'));
  });

  return { photos, photosParPersonne, chargement };
}
