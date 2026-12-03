import { ref, type Ref } from 'vue';
import { loadingController } from '@ionic/vue';
import { choisirPhoto, type SourcePhoto } from '@/services/camera';
import { envoyerPhoto } from '@/services/photos';
import { afficherAlerte } from '@/utils/alerte';
import { compresser } from '@/utils/image';

/** Prendre / importer une photo, la compresser, l'envoyer, avec chargement et alertes. */
export function useEnvoiPhoto(evenementId: string, auteurNom: Ref<string>) {
  const envoiEnCours = ref(false);

  async function ajouterPhoto(source: SourcePhoto) {
    if (envoiEnCours.value) return;

    let brute: string | null;
    try {
      brute = await choisirPhoto(source);
    } catch (e) {
      console.error(e);
      await afficherAlerte("Impossible d'ouvrir l'appareil photo ou la galerie", 'erreur');
      return;
    }
    if (!brute) return; // annulé

    envoiEnCours.value = true;
    const loading = await loadingController.create({ message: 'Envoi de la photo...' });
    await loading.present();
    try {
      const image = await compresser(brute);
      await envoyerPhoto(evenementId, image, auteurNom.value);
      await afficherAlerte('Photo envoyée', 'succes');
    } catch (e) {
      console.error(e);
      await afficherAlerte("L'envoi de la photo a échoué. Réessayez.", 'erreur');
    } finally {
      await loading.dismiss();
      envoiEnCours.value = false;
    }
  }

  return { envoiEnCours, ajouterPhoto };
}
