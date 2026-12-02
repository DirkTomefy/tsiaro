import { ref } from 'vue';
import { onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import type { Unsubscribe } from 'firebase/firestore';
import { auth } from '@/services/firebase';
import { ecouterMesEvenements } from '@/services/evenements';
import type { Evenement } from '@/types/tsiaro';

/** Liste temps réel des événements créés par l'utilisateur connecté. */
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

  return { evenements, chargement };
}
