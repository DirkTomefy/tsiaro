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

  // Filtre « photos de qui » : on retient les personnes MASQUÉES, pour qu'un nouvel auteur
  // soit affiché par défaut sans rien cocher.
  const masques = ref<Set<string>>(new Set());

  const estAffiche = (auteurUid: string) => !masques.value.has(auteurUid);
  const tousAffiches = computed(() => photosParPersonne.value.every((g) => estAffiche(g.auteurUid)));

  function basculer(auteurUid: string) {
    const suivant = new Set(masques.value);
    if (suivant.has(auteurUid)) suivant.delete(auteurUid);
    else suivant.add(auteurUid);
    masques.value = suivant;
  }

  /** Case « Tous » : tout afficher, ou tout masquer si tout était déjà affiché. */
  function basculerTous() {
    masques.value = tousAffiches.value
      ? new Set(photosParPersonne.value.map((g) => g.auteurUid))
      : new Set();
  }

  const groupesAffiches = computed(() => photosParPersonne.value.filter((g) => estAffiche(g.auteurUid)));

  return {
    photos, photosParPersonne, groupesAffiches, chargement,
    estAffiche, tousAffiches, basculer, basculerTous,
  };
}
