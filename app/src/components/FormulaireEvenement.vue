<template>
  <form class="nb-form" novalidate @submit.prevent="emit('valider')">
    <!-- `form` est un objet réactif fourni par useFormulaireEvenement : on édite ses champs -->
    <div class="nb-field">
      <ion-input v-model="form.titre" label="Nom de l'événement" label-placement="stacked"
        placeholder="Ex. Anniversaire, conférence..."
        :class="{ 'ion-invalid ion-touched': erreurs.value.titre }" :error-text="erreurs.value.titre" />
    </div>
    <div class="nb-field">
      <ion-input v-model="form.nomUser" label="Votre nom" label-placement="stacked"
        placeholder="Ex. Rakoto"
        :class="{ 'ion-invalid ion-touched': erreurs.value.nomUser }" :error-text="erreurs.value.nomUser" />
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
        :class="{ 'ion-invalid ion-touched': erreurs.value.date }" :error-text="erreurs.value.date" />
    </div>
    <div class="nb-field">
      <ion-select v-model="form.type" label="Type" label-placement="stacked" interface="popover"
        :class="{ 'ion-invalid ion-touched': erreurs.value.type }" :error-text="erreurs.value.type">
        <ion-select-option v-for="type in TYPEEVENEMENTS" :key="type.value" :value="type.value">
          {{ type.label }}
        </ion-select-option>
      </ion-select>
    </div>

    <div class="nb-actions">
      <ion-button type="submit" expand="block">
        {{ libelleBouton }}
        <ion-icon slot="end" :icon="arrowForwardOutline" />
      </ion-button>
      <slot name="apres-bouton" />
    </div>
  </form>
</template>

<script setup lang="ts">
import { IonInput, IonTextarea, IonSelect, IonSelectOption, IonButton, IonIcon } from '@ionic/vue';
import { arrowForwardOutline } from 'ionicons/icons';
import { TYPEEVENEMENTS, type ErreurFormulaire, type NouvelleEvenement } from '@/types/tsiaro';

defineProps<{
  form: NouvelleEvenement;
  erreurs: ErreurFormulaire;
  libelleBouton: string;
}>();
const emit = defineEmits<{ valider: [] }>();
</script>
