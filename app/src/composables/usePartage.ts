import { computed, onMounted, ref } from 'vue';
import {
  copierTexte, genererQrCode, lienEvenement, partageDisponible, partagerLien,
} from '@/services/partage';
import { afficherAlerte } from '@/utils/alerte';

/** Copie le lien public d'un événement + alerte. Utilisable dans une liste (accueil). */
export function useCopieLien() {
  async function copierLien(id: string) {
    try {
      await copierTexte(lienEvenement(id));
      await afficherAlerte('Lien copié', 'succes');
    } catch {
      await afficherAlerte('Impossible de copier le lien', 'erreur');
    }
  }

  return { copierLien };
}

/** Partage complet d'un événement (page de détail) : lien, QR code, copie, partage natif. */
export function usePartage(id: string, titre: () => string) {
  const { copierLien } = useCopieLien();
  const lien = computed(() => lienEvenement(id));
  const peutPartager = ref(false);
  const qrCode = ref<string | null>(null); // data URL PNG, null tant qu'il n'est pas prêt

  onMounted(async () => {
    peutPartager.value = await partageDisponible();
    try {
      qrCode.value = await genererQrCode(lien.value);
    } catch {
      qrCode.value = null;
    }
  });

  const copier = () => copierLien(id);

  async function partager() {
    try {
      await partagerLien(titre(), `Rejoins « ${titre()} » et partage tes photos !`, lien.value);
    } catch {
      await afficherAlerte('Le partage a échoué', 'erreur');
    }
  }

  return { lien, qrCode, peutPartager, copier, partager };
}
