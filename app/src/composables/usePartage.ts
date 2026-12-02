import { computed, onMounted, ref } from 'vue';
import { copierTexte, lienEvenement, partageDisponible, partagerLien } from '@/services/partage';
import { afficherAlerte } from '@/utils/alerte';

export function usePartage(id: string, titre: () => string) {
  const lien = computed(() => lienEvenement(id));
  const peutPartager = ref(false);

  onMounted(async () => {
    peutPartager.value = await partageDisponible();
  });

  async function copier() {
    try {
      await copierTexte(lien.value);
      await afficherAlerte('Lien copié', 'succes');
    } catch {
      await afficherAlerte('Impossible de copier le lien', 'erreur');
    }
  }

  async function partager() {
    try {
      await partagerLien(titre(), `Rejoins « ${titre()} » et partage tes photos !`, lien.value);
    } catch {
      await afficherAlerte('Le partage a échoué', 'erreur');
    }
  }

  return { lien, peutPartager, copier, partager };
}
