import { computed, ref } from 'vue';
import { onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import type { Unsubscribe } from 'firebase/firestore';
import { auth } from '@/services/firebase';
import { ecouterMesEvenements } from '@/services/evenements';
import type { Evenement } from '@/types/tsiaro';
import { joursAvant } from '@/utils/date';

export type FiltreEvenements = 'tous' | 'a-venir' | 'termines';

export function useMesEvenements() {
  const evenements = ref<Evenement[]>([]);
  const chargement = ref(true);
  let desabonner: Unsubscribe | null = null;

  // Abonnement à l'entrée de la vue, désabonnement à la sortie (cycle de vie Ionic)
  onIonViewWillEnter(() => {
    const uid = auth.currentUser?.uid;
    if (!uid || desabonner) return;
    desabonner = ecouterMesEvenements(uid, (liste) => {
      evenements.value = [...liste].sort((a, b) => a.date.toMillis() - b.date.toMillis());
      chargement.value = false;
    });
  });

  onIonViewWillLeave(() => {
    desabonner?.();
    desabonner = null;
  });

  
  const aVenir = computed(() => evenements.value.filter((e) => joursAvant(e.date.toDate()) >= 0));
  const termines = computed(() =>
    evenements.value.filter((e) => joursAvant(e.date.toDate()) < 0).reverse()
  );

  const filtre = ref<FiltreEvenements>('tous');
  const evenementsFiltres = computed<Evenement[]>(() => {
    if (filtre.value === 'a-venir') return aVenir.value;
    if (filtre.value === 'termines') return termines.value;
    return [...aVenir.value, ...termines.value];
  });

  const estTermine = (e: Evenement) => joursAvant(e.date.toDate()) < 0;

  return { evenements, evenementsFiltres, filtre, estTermine, chargement };
}
