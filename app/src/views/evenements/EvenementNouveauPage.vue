<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/accueil" />
        </ion-buttons>
        <ion-title>Nouvel événement</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="nb-container">
        <span class="nb-badge nb-badge--primary">Nouveau</span>
        <h1 class="nb-title">Créer un événement</h1>
        <p class="nb-lead">Renseignez les premières informations. Vous pourrez les compléter plus tard.</p>

        <FormulaireEvenement :form="form" :erreurs="erreurs" libelle-bouton="Continuer" @valider="submit" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, loadingController,
} from '@ionic/vue';
import FormulaireEvenement from '@/components/FormulaireEvenement.vue';
import { useFormulaireEvenement } from '@/composables/useFormulaireEvenement';
import { creerEvenement } from '@/services/evenements';
import { afficherAlerte } from '@/utils/alerte';

const router = useRouter();
const { form, erreurs, verifier, vider } = useFormulaireEvenement();

async function submit() {
  if (!verifier()) return;

  const loading = await loadingController.create({ message: "Création de l'événement..." });
  await loading.present();

  let id: string;
  try {
    id = await creerEvenement({ ...form });
  } catch (e) {
    console.error(e);
    await loading.dismiss();
    await afficherAlerte("Impossible de créer l'événement. Vérifiez votre connexion et réessayez.", 'erreur', 4000);
    return;
  }

  await loading.dismiss();
  vider();
  router.push({ name: 'evenement-detail', params: { id } });
}
</script>
