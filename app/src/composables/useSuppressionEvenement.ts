import { alertController, loadingController } from '@ionic/vue';
import { supprimerEvenement } from '@/services/evenements';
import { afficherAlerte } from '@/utils/alerte';

/** Supprimer un événement après confirmation (action irréversible). Renvoie true si supprimé. */
export function useSuppressionEvenement(evenementId: string) {
  async function confirmer(titre: string): Promise<boolean> {
    const alerte = await alertController.create({
      header: "Supprimer l'événement ?",
      message: `« ${titre} », ses participants et toutes ses photos seront supprimés définitivement.`,
      cssClass: 'nb-confirmation',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Supprimer', role: 'destructive', cssClass: 'nb-confirmation__danger' },
      ],
    });
    await alerte.present();
    const { role } = await alerte.onDidDismiss();
    return role === 'destructive';
  }

  async function supprimer(titre: string): Promise<boolean> {
    if (!(await confirmer(titre))) return false;

    const loading = await loadingController.create({ message: 'Suppression...' });
    await loading.present();
    try {
      await supprimerEvenement(evenementId);
      await afficherAlerte('Événement supprimé', 'succes');
      return true;
    } catch (e) {
      console.error(e);
      await afficherAlerte('La suppression a échoué. Réessayez.', 'erreur');
      return false;
    } finally {
      await loading.dismiss();
    }
  }

  return { supprimer };
}
