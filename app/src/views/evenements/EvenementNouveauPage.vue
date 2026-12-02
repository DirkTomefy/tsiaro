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

        <form class="nb-form" novalidate @submit.prevent="submit">
          <div class="nb-field">
            <ion-input v-model="form.titre" label="Nom de l'événement" label-placement="stacked"
              placeholder="Ex. Anniversaire, conférence..."
              :class="{ 'ion-invalid ion-touched': errors.value.titre }" :error-text="errors.value.titre" />
          </div>
          <div class="nb-field">
            <ion-input v-model="form.nomUser" label="Votre nom" label-placement="stacked"
              placeholder="Ex. Rakoto"
              :class="{ 'ion-invalid ion-touched': errors.value.nomUser }" :error-text="errors.value.nomUser" />
          </div>
          <div class="nb-field">
            <ion-textarea v-model="form.description" label="Description" label-placement="stacked"
              placeholder="Présentez votre événement..." :rows="4" />
          </div>
          <div class="nb-field">
            <ion-input v-model="form.lieu" label="Lieu" label-placement="stacked"
              placeholder="Adresse ou lieu de l'événement" />
          </div>
          <div class="nb-field">
            <ion-input v-model="form.date" type="date" label="Date prévue" label-placement="stacked"
              :class="{ 'ion-invalid ion-touched': errors.value.date }" :error-text="errors.value.date" />
          </div>
          <div class="nb-field">
            <ion-select v-model="form.type" label="Type" label-placement="stacked" interface="popover"
              :class="{ 'ion-invalid ion-touched': errors.value.type }" :error-text="errors.value.type">
              <ion-select-option v-for="type in TYPEEVENEMENTS" :key="type.value" :value="type.value">
                {{ type.label }}
              </ion-select-option>
            </ion-select>
          </div>

          <div class="nb-actions">
            <ion-button type="submit" expand="block">
              Continuer
              <ion-icon slot="end" :icon="arrowForwardOutline" />
            </ion-button>
            <p class="nb-muted">Cette page constitue actuellement une interface de base : l'enregistrement sera relié à votre API ultérieurement.</p>
          </div>
        </form>
      </div>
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
  IonContent, IonInput, IonTextarea, IonSelect, IonSelectOption,
  IonButton, IonIcon, loadingController, toastController,
} from '@ionic/vue';
import { creerEvenement } from '@/services/evenements';
import { arrowForwardOutline } from 'ionicons/icons';


const router = useRouter();
const route = useRoute();

function formulaireVide(): NouvelleEvenement {
  return {
    titre: '',
    description: '',
    lieu: '',
    nomUser: '',
    date: '',
    type: TYPEEVENEMENTS[0].value,
  };
}

const form = reactive<NouvelleEvenement>(formulaireVide());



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

async function afficherErreur(message: string) {
  const toast = await toastController.create({
    message,
    duration: 4000,
    color: 'danger',
    position: 'bottom',
  });
  await toast.present();
}

async function submit() {
  tentativeFaite.value = true;
  errors.value = validate(form);
  if (Object.keys(errors.value.value).length > 0) return;

  const loading = await loadingController.create({ message: "Création de l'événement..." });
  await loading.present();

  let id: string;
  try {
    id = await creerEvenement({ ...form });
  } catch (e) {
    console.error(e);
    await loading.dismiss();
    await afficherErreur("Impossible de créer l'événement. Vérifiez votre connexion et réessayez.");
    return;
  }

  await loading.dismiss();
  Object.assign(form, formulaireVide());
  tentativeFaite.value = false;
  errors.value = { value: {} };
  router.push({ name: 'evenement-detail', params: { id } });
}
</script>
