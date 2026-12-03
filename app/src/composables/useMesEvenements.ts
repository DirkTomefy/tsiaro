import { computed, ref } from 'vue';
import { onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import type { Unsubscribe } from 'firebase/firestore';
import { auth } from '@/services/firebase';
import { ecouterMesEvenements, getEvenement } from '@/services/evenements';
import { lireEvenementsRejoints } from '@/services/stockage';
import type { Evenement } from '@/types/tsiaro';
import { joursAvant } from '@/utils/date';

export type FiltreEvenements = 'tous' | 'a-venir' | 'termines';
export type FiltreRole = 'tous' | 'moi' | 'invite';

export function useMesEvenements() {
  const crees = ref<Evenement[]>([]); // temps réel (Firestore)
  const rejoints = ref<Evenement[]>([]); // ids gardés sur l'appareil, rechargés à chaque entrée
  const chargement = ref(true);
  let desabonner: Unsubscribe | null = null;

  async function chargerRejoints() {
    const ids = await lireEvenementsRejoints();
    const resultats = await Promise.allSettled(ids.map((id) => getEvenement(id)));
    rejoints.value = resultats
      .map((r) => (r.status === 'fulfilled' ? r.value : null))
      .filter((e): e is Evenement => e !== null); // supprimé ou illisible : ignoré
  }

  // Abonnement à l'entrée de la vue, désabonnement à la sortie (cycle de vie Ionic)
  onIonViewWillEnter(() => {
    chargerRejoints().catch((e) => console.error(e));
    const uid = auth.currentUser?.uid;
    if (!uid || desabonner) return;
    desabonner = ecouterMesEvenements(uid, (liste) => {
      crees.value = liste;
      chargement.value = false;
    });
  });

  /** Créés + rejoints, sans doublon, triés par date croissante. */
  const evenements = computed<Evenement[]>(() => {
    const parId = new Map<string, Evenement>();
    for (const e of [...rejoints.value, ...crees.value]) parId.set(e.id, e);
    return [...parId.values()].sort((a, b) => a.date.toMillis() - b.date.toMillis());
  });

  onIonViewWillLeave(() => {
    desabonner?.();
    desabonner = null;
  });

  
  /** true si l'utilisateur a créé l'événement (sinon il y est invité). */
  const estAMoi = (e: Evenement) => e.createurUid === auth.currentUser?.uid;

  // 1er filtre : rôle (à moi / où je suis invité / tous)
  const filtreRole = ref<FiltreRole>('tous');
  const parRole = computed(() => {
    if (filtreRole.value === 'moi') return evenements.value.filter(estAMoi);
    if (filtreRole.value === 'invite') return evenements.value.filter((e) => !estAMoi(e));
    return evenements.value;
  });

  // 2e filtre : date (à venir / terminés / tous), appliqué sur le résultat du 1er
  const aVenir = computed(() => parRole.value.filter((e) => joursAvant(e.date.toDate()) >= 0));
  const termines = computed(() =>
    parRole.value.filter((e) => joursAvant(e.date.toDate()) < 0).reverse()
  );

  const filtre = ref<FiltreEvenements>('tous');
  const evenementsFiltres = computed<Evenement[]>(() => {
    if (filtre.value === 'a-venir') return aVenir.value;
    if (filtre.value === 'termines') return termines.value;
    return [...aVenir.value, ...termines.value];
  });

  const estTermine = (e: Evenement) => joursAvant(e.date.toDate()) < 0;

  return { evenements, evenementsFiltres, filtre, filtreRole, estAMoi, estTermine, chargement };
}
