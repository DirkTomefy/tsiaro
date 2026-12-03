import { computed, ref } from 'vue';
import type { Unsubscribe } from 'firebase/firestore';
import { ecouterMesNotifications, marquerLues } from '@/services/notifications';
import type { Notification } from '@/types/tsiaro';
import { afficherAlerte } from '@/utils/alerte';

// État GLOBAL (hors de la fonction) : partagé par l'onglet, la cloche et la page Notifications
const notifications = ref<Notification[]>([]);
let desabonner: Unsubscribe | null = null;

/** Texte affiché pour une notification. */
export function texteNotification(n: Notification): string {
  return n.type === 'participant'
    ? `${n.auteurNom} a rejoint « ${n.evenementTitre} »`
    : `${n.auteurNom} a envoyé une photo dans « ${n.evenementTitre} »`;
}

/**
 * À appeler une fois au démarrage, après la connexion (main.ts).
 * Le 1er snapshot contient TOUTES les notifications existantes : on ne fait pas d'alerte pour
 * elles, seulement pour celles qui arrivent ensuite (sinon une rafale d'alertes à chaque ouverture).
 */
export function demarrerNotifications(uid: string) {
  if (desabonner) return;
  let premierSnapshot = true;
  desabonner = ecouterMesNotifications(uid, (toutes, nouvelles) => {
    notifications.value = toutes;
    if (premierSnapshot) {
      premierSnapshot = false;
      return;
    }
    for (const n of nouvelles) afficherAlerte(texteNotification(n), 'info', 3500);
  });
}

/** À la déconnexion : arrêter l'écoute et vider la liste (elle appartenait à l'ancien compte). */
export function arreterNotifications() {
  desabonner?.();
  desabonner = null;
  notifications.value = [];
}

export function useNotifications() {
  const nonLues = computed(() => notifications.value.filter((n) => !n.lue));

  async function toutMarquerLu() {
    await marquerLues(nonLues.value.map((n) => n.id));
  }

  return { notifications, nonLues, toutMarquerLu };
}
