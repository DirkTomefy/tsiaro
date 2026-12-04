import { computed, ref } from 'vue';
import { onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import type { Unsubscribe } from 'firebase/firestore';
import { auth } from '@/services/firebase';
import { ecouterMesEvenements, getEvenement } from '@/services/evenements';
import { ecouterReseau, estEnLigne } from '@/services/reseau';
import { lireEvenementsRejoints } from '@/services/stockage';
import type { Evenement } from '@/types/tsiaro';
import { joursAvant } from '@/utils/date';

export type FiltreEvenements = 'tous' | 'a-venir' | 'termines';
export type FiltreRole = 'tous' | 'moi' | 'invite';
export type EtatDonnees = 'chargement' | 'a-jour' | 'hors-ligne' | 'connexion-faible' | 'erreur';

const DELAI_SERVEUR_MS = 8_000;

export function useMesEvenements() {
  const crees = ref<Evenement[]>([]); // temps réel (Firestore)
  const rejoints = ref<Evenement[]>([]); // ids gardés sur l'appareil, rechargés à chaque entrée
  const enLigne = ref(estEnLigne());
  const serveurConfirme = ref(false);
  const rejointsCharges = ref(false);
  const rejointsInjoignables = ref(false);
  const delaiDepasse = ref(false);
  const erreur = ref(false);
  let desabonner: Unsubscribe | null = null;
  let arreterReseau: (() => void) | null = null;
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  let tentative = 0;

  async function chargerRejoints() {
    const courante = tentative;
    const ids = await lireEvenementsRejoints();
    const resultats = await Promise.allSettled(ids.map((id) => getEvenement(id)));
    if (courante !== tentative) return;
    const injoignables = new Set(
      ids.filter((_, i) => {
        const r = resultats[i];
        return r.status === 'rejected' && r.reason?.code !== 'permission-denied';
      })
    );
    const lus = resultats
      .map((r) => (r.status === 'fulfilled' ? r.value : null))
      .filter((e): e is Evenement => e !== null);
    rejoints.value = [...lus, ...rejoints.value.filter((e) => injoignables.has(e.id))];
    rejointsInjoignables.value = injoignables.size > 0;
    rejointsCharges.value = true;
  }

  function arreter() {
    tentative += 1;
    clearTimeout(minuteur);
    desabonner?.();
    desabonner = null;
  }

  function charger() {
    arreter();
    serveurConfirme.value = false;
    rejointsCharges.value = false;
    rejointsInjoignables.value = false;
    delaiDepasse.value = false;
    erreur.value = false;
    enLigne.value = estEnLigne();
    minuteur = setTimeout(() => { delaiDepasse.value = true; }, DELAI_SERVEUR_MS);

    chargerRejoints().catch((e) => {
      console.error(e);
      erreur.value = true;
    });
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    desabonner = ecouterMesEvenements(
      uid,
      (liste, depuisCache) => {
        if (!depuisCache || liste.length) crees.value = liste;
        serveurConfirme.value = !depuisCache;
      },
      (e) => {
        console.error(e);
        erreur.value = true;
      }
    );
  }

  const etat = computed<EtatDonnees>(() => {
    if (!enLigne.value) return 'hors-ligne';
    if (erreur.value) return 'erreur';
    if (serveurConfirme.value && rejointsCharges.value && !rejointsInjoignables.value) return 'a-jour';
    if (rejointsInjoignables.value || delaiDepasse.value) return 'connexion-faible';
    return 'chargement';
  });

  onIonViewWillEnter(() => {
    arreterReseau ??= ecouterReseau((connecte) => {
      if (connecte) charger();
      else enLigne.value = false;
    });
    charger();
  });

  /** Créés + rejoints, sans doublon, triés par date croissante. */
  const evenements = computed<Evenement[]>(() => {
    const parId = new Map<string, Evenement>();
    for (const e of [...rejoints.value, ...crees.value]) parId.set(e.id, e);
    return [...parId.values()].sort((a, b) => a.date.toMillis() - b.date.toMillis());
  });

  onIonViewWillLeave(() => {
    arreter();
    arreterReseau?.();
    arreterReseau = null;
  });

  
  /** true si l'utilisateur a créé l'événement (sinon il y est invité). */
  const estAMoi = (e: Evenement) => e.createurUid === auth.currentUser?.uid;

  // 1er filtre : rôle (à moi / où je suis invité / tous)
  const filtreRole = ref<FiltreRole>('tous');
  const parRole = computed(() => {
    if (filtreRole.value === 'moi') return evenements.value.filter(estAMoi);
    if (filtreRole.value === 'invite') return evenements.value.filter((e) => !estAMoi(e));
    return evenements.value;
  });

  // 2e filtre : date (à venir / terminés / tous), appliqué sur le résultat du 1er
  const aVenir = computed(() => parRole.value.filter((e) => joursAvant(e.date.toDate()) >= 0));
  const termines = computed(() =>
    parRole.value.filter((e) => joursAvant(e.date.toDate()) < 0).reverse()
  );

  const filtre = ref<FiltreEvenements>('tous');
  const evenementsFiltres = computed<Evenement[]>(() => {
    if (filtre.value === 'a-venir') return aVenir.value;
    if (filtre.value === 'termines') return termines.value;
    return [...aVenir.value, ...termines.value];
  });

  const estTermine = (e: Evenement) => joursAvant(e.date.toDate()) < 0;

  return { evenements, evenementsFiltres, filtre, filtreRole, estAMoi, estTermine, etat, recharger: charger };
}
