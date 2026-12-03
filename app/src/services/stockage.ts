import { Preferences } from '@capacitor/preferences';

export async function ecrire<T>(cle: string, valeur: T): Promise<void> {
  await Preferences.set({ key: cle, value: JSON.stringify(valeur) });
}

export async function lire<T>(
  cle: string,
  defaut: T,
  valide: (x: unknown) => x is T,
): Promise<T> {
  const { value } = await Preferences.get({ key: cle });
  if (value === null) return defaut;
  try {
    const donnee: unknown = JSON.parse(value);
    return valide(donnee) ? donnee : defaut;
  } catch {
    return defaut;
  }
}

// ---- Données Tsiaro gardées sur l'appareil (Preferences) ----

const CLE_REJOINTS = 'evenements-rejoints';
const CLE_IDENTITE = 'identite';

export interface Identite {
  nom: string;
  prenom: string;
}

const estListeIds = (x: unknown): x is string[] =>
  Array.isArray(x) && x.every((v) => typeof v === 'string');

const estIdentite = (x: unknown): x is Identite =>
  typeof x === 'object' && x !== null &&
  typeof (x as Identite).nom === 'string' && typeof (x as Identite).prenom === 'string';

/** Ids des événements rejoints sur cet appareil (pour les retrouver sur l'accueil). */
export function lireEvenementsRejoints(): Promise<string[]> {
  return lire(CLE_REJOINTS, [], estListeIds);
}

export async function memoriserEvenementRejoint(id: string): Promise<void> {
  const ids = await lireEvenementsRejoints();
  if (!ids.includes(id)) await ecrire(CLE_REJOINTS, [...ids, id]);
}

/** Dernier nom/prénom saisi, pour pré-remplir le formulaire « Participer ». */
export function lireIdentite(): Promise<Identite> {
  return lire(CLE_IDENTITE, { nom: '', prenom: '' }, estIdentite);
}

export function memoriserIdentite(identite: Identite): Promise<void> {
  return ecrire(CLE_IDENTITE, identite);
}
