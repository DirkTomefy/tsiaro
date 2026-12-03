import { computed, ref, watch, type Ref } from 'vue';
import { auth } from '@/services/firebase';
import { getMaParticipation, nomComplet, rejoindre } from '@/services/participants';
import { notifierCreateur } from '@/services/notifications';
import {
  lireIdentite, memoriserEvenementRejoint, memoriserIdentite, type Identite,
} from '@/services/stockage';
import type { Evenement } from '@/types/tsiaro';

/**
 * Statut de l'utilisateur courant dans un événement : créateur ? participant ? sous quel nom ?
 * Le créateur est toujours participant (inscrit à la création, ou rattrapé ici pour les anciens événements).
 */
export function useParticipation(evenementId: string, evenement: Ref<Evenement | null>) {
  const estParticipant = ref(false);
  const monNom = ref('');
  const chargement = ref(true);
  const identite = ref<Identite>({ nom: '', prenom: '' }); // pré-remplissage du formulaire

  const estCreateur = computed(
    () => !!evenement.value && evenement.value.createurUid === auth.currentUser?.uid
  );

  async function charger(evt: Evenement) {
    chargement.value = true;
    try {
      identite.value = await lireIdentite();
      let participation = await getMaParticipation(evenementId);
      if (!participation && evt.createurUid === auth.currentUser?.uid) {
        // Événement créé avant l'inscription automatique du créateur : on l'inscrit maintenant
        await rejoindre(evenementId, evt.createurNom, '');
        participation = await getMaParticipation(evenementId);
      }
      estParticipant.value = !!participation;
      monNom.value = participation ? nomComplet(participation) : '';
    } finally {
      chargement.value = false;
    }
  }

  // L'événement arrive après le montage (chargement Firestore) : on attend qu'il soit là
  watch(evenement, (evt) => {
    if (evt) charger(evt).catch((e) => console.error(e));
  }, { immediate: true });

  /** Rejoint l'événement sous ce nom ; mémorise l'événement et l'identité sur l'appareil. */
  async function participer(nom: string, prenom: string) {
    await rejoindre(evenementId, nom, prenom);
    await Promise.all([memoriserEvenementRejoint(evenementId), memoriserIdentite({ nom, prenom })]);
    // Prévenir le créateur ; un échec ici ne doit pas annuler l'inscription déjà faite
    if (evenement.value) {
      notifierCreateur(evenement.value, 'participant', nomComplet({ nom, prenom })).catch((e) => console.error(e));
    }
    estParticipant.value = true;
    monNom.value = nomComplet({ nom, prenom });
  }

  return { estCreateur, estParticipant, monNom, identite, chargement, participer };
}
