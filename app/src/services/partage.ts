import { Share } from '@capacitor/share';
import QRCode from 'qrcode';

const BASE_URL = import.meta.env.DEPLOY_ONLINE_URL || 'https://tsiaro.vercel.app';

export function lienEvenement(id: string): string {
  return `${BASE_URL}/evenements/${id}`;
}

export async function copierTexte(texte: string): Promise<void> {
  if (!navigator.clipboard) {
    throw new Error('Presse-papiers indisponible');
  }
  await navigator.clipboard.writeText(texte);
}

export async function partageDisponible(): Promise<boolean> {
  const { value } = await Share.canShare();
  return value;
}

export async function partagerLien(titre: string, texte: string, url: string): Promise<boolean> {
  try {
    await Share.share({ title: titre, text: texte, url, dialogTitle: titre });
    return true;
  } catch (erreur) {
    if (erreur instanceof Error && /cancel/i.test(erreur.message)) return false;
    throw erreur;
  }
}

/** Génère le QR code d'un texte (ici le lien) en image PNG data URL, pour une <img>. */
export async function genererQrCode(texte: string): Promise<string> {
  return QRCode.toDataURL(texte, {
    width: 512, // net même sur écran haute densité, réduit en CSS
    margin: 2, // zone blanche autour : nécessaire pour que les appareils photo lisent le code
    errorCorrectionLevel: 'M',
    color: { dark: '#141b4d', light: '#ffffff' }, // marine du thème sur blanc : contraste fort
  });
}
