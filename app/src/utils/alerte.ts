import { toastController } from '@ionic/vue';
import { alertCircleOutline, checkmarkCircleOutline, notificationsOutline } from 'ionicons/icons';

export type TypeAlerte = 'succes' | 'erreur' | 'info';

const ICONES: Record<TypeAlerte, string> = {
  succes: checkmarkCircleOutline,
  erreur: alertCircleOutline,
  info: notificationsOutline,
};

export async function afficherAlerte(message: string, type: TypeAlerte, duree = 2500) {
  const toast = await toastController.create({
    message,
    icon: ICONES[type],
    duration: duree,
    position: 'top',
    cssClass: `nb-alerte--${type}`,
  });
  await toast.present();
}
