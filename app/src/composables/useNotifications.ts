import { computed, ref } from 'vue';
import type { Unsubscribe } from 'firebase/firestore';
import { ecouterMesNotifications, marquerLues } from '@/services/notifications';
import type { Notification } from '@/types/tsiaro';
import { afficherAlerte } from '@/utils/alerte';

// État GLOBAL (hors de la fonction) : partagé par l'onglet, la cloche et la page Notifications
const notifications = ref<Notification[]>([]);
let desabonner: Unsubscribe | null = null;

/** Plusieurs notifications identiques à la suite (ex. 4 photos de Koto) affichées en une ligne. */
export interface GroupeNotifications {
  id: string;
  type: Notification['type'];
  auteurUid: string;
  auteurNom: string;
  evenementId: string;
  evenementTitre: string;
  creeLe: Notification['creeLe']; // la plus récente
  lue: boolean;
  nombre: number;
}

/** Texte affiché pour une notification (ou un groupe de notifications). */
export function texteNotification(
  n: Pick<Notification, 'type' | 'auteurNom' | 'evenementTitre'> & { nombre?: number }
): string {
  if (n.type === 'participant') return `${n.auteurNom} a rejoint « ${n.evenementTitre} »`;
  const photos = (n.nombre ?? 1) > 1 ? `${n.nombre} photos` : 'une photo';
  return `${n.auteurNom} a envoyé ${photos} dans « ${n.evenementTitre} »`;
}

/** Regroupe les notifications consécutives de même type, même auteur, même événement et même état lu. */
function regrouper(liste: Notification[]): GroupeNotifications[] {
  const groupes: GroupeNotifications[] = [];
  for (const n of liste) {
    const dernier = groupes[groupes.length - 1];
    if (
      dernier && dernier.type === n.type && dernier.evenementId === n.evenementId
      && dernier.auteurUid === n.auteurUid && dernier.lue === n.lue
    ) {
      dernier.nombre += 1;
      continue;
    }
    groupes.push({
      id: n.id, type: n.type, auteurUid: n.auteurUid, auteurNom: n.auteurNom, evenementId: n.evenementId,
      evenementTitre: n.evenementTitre, creeLe: n.creeLe, lue: n.lue, nombre: 1,
    });
  }
  return groupes;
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
  const groupes = computed(() => regrouper(notifications.value));

  async function toutMarquerLu() {
    await marquerLues(nonLues.value.map((n) => n.id));
  }

  return { notifications, groupes, nonLues, toutMarquerLu };
}
