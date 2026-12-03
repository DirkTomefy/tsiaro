import { reactive, ref, watch } from 'vue';
import { TYPEEVENEMENTS, type Evenement, type ErreurFormulaire, type NouvelleEvenement } from '@/types/tsiaro';
import { aujourdhui } from '@/utils/date';

function formulaireVide(): NouvelleEvenement {
  return { titre: '', description: '', lieu: '', nomUser: '', date: '', type: TYPEEVENEMENTS[0].value };
}

/** Date d'un Timestamp au format du champ `type="date"` : AAAA-MM-JJ (heure locale). */
function versChampDate(evenement: Evenement): string {
  const d = evenement.date.toDate();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** État + validation du formulaire d'événement, partagé par les pages Créer et Modifier. */
export function useFormulaireEvenement() {
  const form = reactive<NouvelleEvenement>(formulaireVide());
  const erreurs = ref<ErreurFormulaire>({ value: {} });
  const tentativeFaite = ref(false);
  // En modification, une date déjà passée reste acceptée si on ne la change pas
  let dateInitiale: string | null = null;

  function valider(f: NouvelleEvenement): ErreurFormulaire {
    const e: ErreurFormulaire = { value: {} };
    if (!f.titre.trim()) e.value.titre = "Le nom de l'événement est obligatoire.";
    if (!f.nomUser.trim()) e.value.nomUser = 'Votre nom est obligatoire.';
    if (!f.date) e.value.date = 'La date est obligatoire.';
    else if (f.date !== dateInitiale && f.date < aujourdhui()) {
      e.value.date = 'La date ne peut pas être dans le passé.';
    }
    if (!TYPEEVENEMENTS.some((t) => t.value === f.type)) e.value.type = "Choisissez un type d'événement.";
    return e;
  }

  // Après une première tentative, les erreurs se mettent à jour pendant la saisie
  watch(form, () => {
    if (tentativeFaite.value) erreurs.value = valider(form);
  });

  /** Valide et renvoie true si le formulaire peut être envoyé. */
  function verifier(): boolean {
    tentativeFaite.value = true;
    erreurs.value = valider(form);
    return Object.keys(erreurs.value.value).length === 0;
  }

  function vider() {
    Object.assign(form, formulaireVide());
    dateInitiale = null;
    tentativeFaite.value = false;
    erreurs.value = { value: {} };
  }

  /** Pré-remplit le formulaire avec un événement existant (page Modifier). */
  function remplir(evenement: Evenement) {
    const date = versChampDate(evenement);
    dateInitiale = date;
    Object.assign(form, {
      titre: evenement.titre,
      description: evenement.description,
      lieu: evenement.lieu,
      nomUser: evenement.createurNom,
      date,
      type: evenement.type,
    });
  }

  return { form, erreurs, verifier, vider, remplir };
}
