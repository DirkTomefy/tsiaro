<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="`/evenements/${id}`" text="" />
        </ion-buttons>
        <ion-title>Modifier l'événement</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="nb-container">
        <p v-if="chargement" class="nb-muted">Chargement...</p>

        <!-- Seul le créateur peut modifier (aussi bloqué côté serveur par firestore.rules) -->
        <div v-else-if="!evenement || !estCreateur" class="nb-empty">
          <div class="nb-icon-bubble" aria-hidden="true">
            <ion-icon :icon="lockClosedOutline" />
          </div>
          <h3>Modification impossible</h3>
          <p class="nb-muted">Seul le créateur de l'événement peut le modifier.</p>
          <ion-button fill="outline" @click="router.replace(`/evenements/${id}`)">Retour à l'événement</ion-button>
        </div>

        <template v-else>
          <span class="nb-badge nb-badge--primary">Modification</span>
          <h1 class="nb-title">{{ evenement.titre }}</h1>
          <p class="nb-lead">Les invités verront les nouvelles informations aussitôt.</p>
          <FormulaireEvenement :form="form" :erreurs="erreurs" libelle-bouton="Enregistrer" @valider="enregistrer" />
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonIcon, IonContent,
  loadingController, useIonRouter,
} from '@ionic/vue';
import { lockClosedOutline } from 'ionicons/icons';
import FormulaireEvenement from '@/components/FormulaireEvenement.vue';
import { useEvenement } from '@/composables/useEvenement';
import { useFormulaireEvenement } from '@/composables/useFormulaireEvenement';
import { auth } from '@/services/firebase';
import { modifierEvenement } from '@/services/evenements';
import { afficherAlerte } from '@/utils/alerte';

const props = defineProps<{ id: string }>();
const router = useRouter();
const ionRouter = useIonRouter();

const { evenement, chargement } = useEvenement(props.id);
const { form, erreurs, verifier, remplir } = useFormulaireEvenement();
const estCreateur = computed(() => evenement.value?.createurUid === auth.currentUser?.uid);

// Pré-remplir dès que l'événement est chargé
watch(evenement, (evt) => {
  if (evt) remplir(evt);
});

async function enregistrer() {
  if (!verifier()) return;

  const loading = await loadingController.create({ message: 'Enregistrement...' });
  await loading.present();
  try {
    await modifierEvenement(props.id, { ...form });
    await afficherAlerte('Événement modifié', 'succes');
    // Retour à la page détail déjà ouverte (elle se recharge à l'entrée) ; sinon on l'ouvre
    if (ionRouter.canGoBack()) ionRouter.back();
    else router.replace({ name: 'evenement-detail', params: { id: props.id } });
  } catch (e) {
    console.error(e);
    await afficherAlerte("Impossible d'enregistrer. Vérifiez votre connexion et réessayez.", 'erreur', 4000);
  } finally {
    await loading.dismiss();
  }
}
</script>
