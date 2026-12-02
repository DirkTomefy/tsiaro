import { Share } from '@capacitor/share';

export function lienEvenement(id: string): string {
  return `${window.location.origin}/e/${id}`;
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
