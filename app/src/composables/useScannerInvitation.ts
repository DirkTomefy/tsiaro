import { useRouter } from 'vue-router';
import { ErreurScan, scanDisponible, scannerInvitationEvenement } from '@/services/scannerInvitation';
import { afficherAlerte } from '@/utils/alerte';

export function useScannerInvitation() {
  const router = useRouter();
  const disponible = scanDisponible();

  async function scanner() {
    try {
      const id = await scannerInvitationEvenement();
      if (id) await router.push({ name: 'evenement-detail', params: { id } });
    } catch (e) {
      console.error('Erreur lors du scan du QR code :', e);
      const message = e instanceof ErreurScan ? e.message : 'Le scan du QR code a échoué. Réessayez.';
      await afficherAlerte(message, 'erreur', 4000);
    }
  }

  return { disponible, scanner };
}
