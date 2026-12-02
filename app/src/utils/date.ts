export function aujourdhui(): string {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mois}-${jour}`;
}
/** Nombre de jours entre aujourd'hui et `date` (négatif si passée), heures ignorées. */
export function joursAvant(date: Date): number {
  const debut = new Date();
  debut.setHours(0, 0, 0, 0);
  const cible = new Date(date);
  cible.setHours(0, 0, 0, 0);
  return Math.round((cible.getTime() - debut.getTime()) / 86_400_000);
}

/** Libellé court du temps restant : « Aujourd'hui », « Demain », « Dans N jours », « Terminé ». */
export function compteARebours(date: Date): string {
  const jours = joursAvant(date);
  if (jours === 0) return "Aujourd'hui";
  if (jours === 1) return 'Demain';
  if (jours > 1) return `Dans ${jours} jours`;
  return 'Terminé';
}
