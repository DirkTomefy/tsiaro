import { computed, reactive, ref } from 'vue';
import { loadingController } from '@ionic/vue';
import {
  connexion, deconnexion, envoyerReinitialisation, inscription, messageErreurAuth,
} from '@/services/auth';
import { afficherAlerte } from '@/utils/alerte';

export type ModeConnexion = 'connexion' | 'inscription';

const EMAIL_VALIDE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Formulaire de connexion / inscription par email. */
export function useConnexion() {
  const mode = ref<ModeConnexion>('connexion');
  const form = reactive({ email: '', motDePasse: '', confirmation: '' });
  const erreurs = ref<Partial<Record<keyof typeof form, string>>>({});
  const estInscription = computed(() => mode.value === 'inscription');

  function verifier(): boolean {
    const e: typeof erreurs.value = {};
    if (!EMAIL_VALIDE.test(form.email.trim())) e.email = 'Adresse email invalide.';
    if (form.motDePasse.length < 6) e.motDePasse = '6 caractères minimum.';
    if (estInscription.value && form.confirmation !== form.motDePasse) {
      e.confirmation = 'Les mots de passe ne correspondent pas.';
    }
    erreurs.value = e;
    return Object.keys(e).length === 0;
  }

  /** Renvoie true si l'utilisateur est connecté à la fin. */
  async function valider(): Promise<boolean> {
    if (!verifier()) return false;
    const loading = await loadingController.create({
      message: estInscription.value ? 'Création du compte...' : 'Connexion...',
    });
    await loading.present();
    try {
      if (estInscription.value) await inscription(form.email, form.motDePasse);
      else await connexion(form.email, form.motDePasse);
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

  return { mode, form, erreurs, estInscription, valider, motDePasseOublie };
}

/**
 * Déconnexion. On recharge la page ensuite : les pages Ionic restent en cache et
 * garderaient les données de l'ancien compte (événements, notifications).
 */
export async function seDeconnecter() {
  await deconnexion();
  window.location.replace('/connexion');
}
