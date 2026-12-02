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
      <div class="intro">
        <h1>Créer un événement</h1>
        <p>Renseignez les premières informations. Vous pourrez les compléter plus tard.</p>
      </div>

      <ion-list lines="full">
        <ion-item>
          <ion-input v-model="form.titre" label="Nom de l'événement" label-placement="stacked"
            placeholder="Ex. Anniversaire, conférence..." required />
        </ion-item>
        <ion-item>
          <ion-input v-model="form.nomUser" label="Nom" label-placement="stacked"
            placeholder="Ex. Rakoto" required />
        </ion-item>
        <ion-item>
          <ion-textarea v-model="form.description" label="Description" label-placement="stacked"
            placeholder="Présentez votre événement..." :rows="4" />
        </ion-item>
        <ion-item>
          <ion-input v-model="form.lieu" label="Lieu" label-placement="stacked"
            placeholder="Adresse ou lieu de l'événement" />
        </ion-item>
        <ion-item>
          <ion-input v-model="form.date" type="date" label="Date" label-placement="stacked" />
        </ion-item>
        <ion-item>
          <ion-select v-model="form.type" label="Type" label-placement="stacked">
            <ion-select-option v-for="type in TYPEEVENEMENTS" :value="type.value">
              {{ type.label }}
            </ion-select-option>
          </ion-select>
        </ion-item>
      </ion-list>

      <ion-button expand="block" class="submit-button" :disabled="!form.titre.trim()" @click="submit">
        Continuer
      </ion-button>
      <ion-text color="medium">
        <p class="note">Cette page constitue actuellement une interface de base : l'enregistrement sera relié à votre API ultérieurement.</p>
      </ion-text>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { TYPEEVENEMENTS, type TypeEvenement } from '@/types/tsiaro';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonContent, IonList, IonItem, IonInput, IonTextarea, IonButton, IonText,
} from '@ionic/vue';

const router = useRouter();

const form = reactive({
  titre: '',
  description: '',
  lieu: '',
  nomUser : '',
  date: '',
  type: TYPEEVENEMENTS[0].value as TypeEvenement,
});

function submit() {
  // TODO: envoyer les données à l'API puis rediriger vers la page de l'événement créé.
  // En attendant la création côté serveur, on revient à l'accueil.
  router.push('/accueil');
}
</script>

<style scoped>
.intro h1 { font-size: 25px; font-weight: 750; }
.intro p, .note { color: var(--ion-color-medium); line-height: 1.5; }
.submit-button { margin-top: 28px; }
</style>
