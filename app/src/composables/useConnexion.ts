import { reactive, ref } from 'vue';
import { alertController, loadingController } from '@ionic/vue';
import {
  connexionOuInscription, deconnexion, envoyerReinitialisation, messageErreurAuth,
} from '@/services/auth';
import { afficherAlerte } from '@/utils/alerte';

const EMAIL_VALIDE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Formulaire unique : connexion, ou création automatique du compte s'il n'existe pas. */
export function useConnexion() {
  const form = reactive({ email: '', motDePasse: '' });
  const erreurs = ref<Partial<Record<keyof typeof form, string>>>({});

  function verifier(): boolean {
    const e: typeof erreurs.value = {};
    if (!EMAIL_VALIDE.test(form.email.trim())) e.email = 'Adresse email invalide.';
    if (form.motDePasse.length < 6) e.motDePasse = '6 caractères minimum.';
    erreurs.value = e;
    return Object.keys(e).length === 0;
  }

  /** Renvoie true si l'utilisateur est connecté à la fin. */
  async function valider(): Promise<boolean> {
    if (!verifier()) return false;
    const loading = await loadingController.create({ message: 'Connexion...' });
    await loading.present();
    try {
      const { nouveau } = await connexionOuInscription(form.email, form.motDePasse);
      if (nouveau) await afficherAlerte('Compte créé. Bienvenue !', 'succes');
      return true;
    } catch (e) {
      console.error(e);
      await afficherAlerte(messageErreurAuth(e), 'erreur', 3500);
      return false;
    } finally {
      await loading.dismiss();
    }
  }

  async function motDePasseOublie() {
    if (!EMAIL_VALIDE.test(form.email.trim())) {
      erreurs.value = { email: 'Entrez votre email pour recevoir le lien.' };
      return;
    }
    try {
      await envoyerReinitialisation(form.email);
      await afficherAlerte('Email de réinitialisation envoyé.', 'succes', 3500);
    } catch (e) {
      console.error(e);
      await afficherAlerte(messageErreurAuth(e), 'erreur', 3500);
    }
  }

  return { form, erreurs, valider, motDePasseOublie };
}

/** Demande confirmation avant de déconnecter. Renvoie true si l'utilisateur valide. */
async function confirmerDeconnexion(): Promise<boolean> {
  const alerte = await alertController.create({
    header: 'Se déconnecter ?',
    message: 'Vous devrez vous reconnecter pour revoir vos événements.',
    cssClass: 'nb-confirmation',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Se déconnecter', role: 'confirm', cssClass: 'nb-confirmation__danger' },
    ],
  });
  await alerte.present();
  const { role } = await alerte.onDidDismiss();
  return role === 'confirm';
}

/**
 * Déconnexion après confirmation. On recharge la page ensuite : les pages Ionic restent en cache et
 * garderaient les données de l'ancien compte (événements, notifications).
 */
export async function seDeconnecter() {
  if (!(await confirmerDeconnexion())) return;
  await deconnexion();
  window.location.replace('/connexion');
}
