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

/** Temps écoulé court : « à l'instant », « il y a 5 min », « il y a 3 h », « il y a 2 j », sinon la date. */
export function ilYa(date: Date): string {
  const minutes = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const heures = Math.floor(minutes / 60);
  if (heures < 24) return `il y a ${heures} h`;
  const jours = Math.floor(heures / 24);
  if (jours < 7) return `il y a ${jours} j`;
  return date.toLocaleDateString('fr-FR', { dateStyle: 'medium' });
}
