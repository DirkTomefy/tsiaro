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
            placeholder="Ex. Anniversaire, conférence..."
            :class="{ 'ion-invalid ion-touched': errors.value.titre }" :error-text="errors.value.titre" />
        </ion-item>
        <ion-item>
          <ion-input v-model="form.nomUser" label="Nom" label-placement="stacked"
            placeholder="Ex. Rakoto"
            :class="{ 'ion-invalid ion-touched': errors.value.nomUser }" :error-text="errors.value.nomUser" />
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
          <ion-input v-model="form.date" type="date" label="Date Prevue" label-placement="stacked"
            :class="{ 'ion-invalid ion-touched': errors.value.date }" :error-text="errors.value.date" />
        </ion-item>
        <ion-item>
          <ion-select v-model="form.type" label="Type" label-placement="stacked"
            :class="{ 'ion-invalid ion-touched': errors.value.type }" :error-text="errors.value.type">
            <ion-select-option v-for="type in TYPEEVENEMENTS" :key="type.value" :value="type.value">
              {{ type.label }}
            </ion-select-option>
          </ion-select>
        </ion-item>
      </ion-list>

      <ion-button expand="block" class="submit-button" @click="submit">
        Continuer
      </ion-button>
      <ion-text color="medium">
        <p class="note">Cette page constitue actuellement une interface de base : l'enregistrement sera relié à votre API ultérieurement.</p>
      </ion-text>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { TYPEEVENEMENTS, type TypeEvenement , type NouvelleEvenement,type ErreurFormulaire } from '@/types/tsiaro';
import { aujourdhui } from "@/utils/date";
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonContent, IonList, IonItem, IonInput, IonTextarea, IonSelect, IonSelectOption,
  IonButton, IonText,
} from '@ionic/vue';


const router = useRouter();
const route = useRoute();

const form = reactive<NouvelleEvenement>({
  titre: '',
  description: '',
  lieu: '',
  nomUser: '',
  date: '',
  type: TYPEEVENEMENTS[0].value,
});



const errors = ref<ErreurFormulaire>({ value: {} });
const tentativeFaite = ref(false);



function validate(f: NouvelleEvenement): ErreurFormulaire {
  const erreurs: ErreurFormulaire = { value: {}, url: route.fullPath };

  if (!f.titre.trim()) erreurs.value.titre = "Le nom de l'événement est obligatoire.";
  if (!f.nomUser.trim()) erreurs.value.nomUser = 'Votre nom est obligatoire.';

  if (!f.date) erreurs.value.date = 'La date est obligatoire.';
  else if (f.date < aujourdhui()) erreurs.value.date = 'La date ne peut pas être dans le passé.';

  if (!TYPEEVENEMENTS.some(t => t.value === f.type)) erreurs.value.type = "Choisissez un type d'événement.";

  return erreurs;
}

watch(form, () => {
  if (tentativeFaite.value) errors.value = validate(form);
});

function submit() {
  tentativeFaite.value = true;
  errors.value = validate(form);
  if (Object.keys(errors.value.value).length > 0) return;

  router.push('/accueil');
}
</script>

<style scoped>
.intro h1 { font-size: 25px; font-weight: 750; }
.intro p, .note { color: var(--ion-color-medium); line-height: 1.5; }
.submit-button { margin-top: 28px; }
</style>
