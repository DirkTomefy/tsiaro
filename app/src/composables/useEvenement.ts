import { onMounted, ref } from 'vue';
import { getEvenement } from '@/services/evenements';
import type { Evenement } from '@/types/tsiaro';

export function useEvenement(id: string) {
  const evenement = ref<Evenement | null>(null);
  const chargement = ref(true);

  async function charger() {
    chargement.value = true;
    try {
      evenement.value = await getEvenement(id);
    } catch {
      evenement.value = null;
    } finally {
      chargement.value = false;
    }
  }

  onMounted(charger);

  return { evenement, chargement, charger };
}
