import { ref } from 'vue';
import { onIonViewWillEnter } from '@ionic/vue';
import { getEvenement } from '@/services/evenements';
import type { Evenement } from '@/types/tsiaro';

export function useEvenement(id: string) {
  const evenement = ref<Evenement | null>(null);
  const chargement = ref(true); // vrai seulement au premier chargement (pas de clignotement ensuite)

  async function charger() {
    try {
      evenement.value = await getEvenement(id);
    } catch {
      evenement.value = null;
    } finally {
      chargement.value = false;
    }
  }

  // À chaque entrée dans la vue (pas seulement au montage) : la page Ionic reste en cache,
  // il faut relire l'événement après une modification faite sur une autre page.
  onIonViewWillEnter(charger);

  return { evenement, chargement, charger };
}
