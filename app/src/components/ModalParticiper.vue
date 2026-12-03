<template>
  <!-- Feuille qui monte du bas de l'écran (pratique au pouce sur téléphone) -->
  <ion-modal :is-open="ouvert" :initial-breakpoint="0.75" :breakpoints="[0, 0.75, 1]"
    @will-present="preRemplir" @did-dismiss="emit('fermer')">
    <ion-content class="ion-padding">
      <span class="nb-badge nb-badge--primary">Invitation</span>
      <h2 class="nb-title modal__titre">Participer à « {{ titre }} »</h2>
      <p class="nb-muted">Votre nom s'affichera sur les photos que vous envoyez.</p>

      <form class="nb-form" novalidate @submit.prevent="valider">
        <div class="nb-field">
          <ion-input v-model="prenom" label="Prénom" label-placement="stacked" placeholder="Ex. Jean"
            autocomplete="given-name"
            :class="{ 'ion-invalid ion-touched': erreurs.prenom }" :error-text="erreurs.prenom" />
        </div>
        <div class="nb-field">
          <ion-input v-model="nom" label="Nom" label-placement="stacked" placeholder="Ex. Rakoto"
            autocomplete="family-name"
            :class="{ 'ion-invalid ion-touched': erreurs.nom }" :error-text="erreurs.nom" />
        </div>
        <ion-button type="submit" expand="block">
          <ion-icon slot="start" :icon="checkmarkOutline" />
          Participer
        </ion-button>
      </form>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { IonModal, IonContent, IonInput, IonButton, IonIcon } from '@ionic/vue';
import { checkmarkOutline } from 'ionicons/icons';
import type { Identite } from '@/services/stockage';

const props = defineProps<{ ouvert: boolean; titre: string; identite: Identite }>();
const emit = defineEmits<{ fermer: []; participer: [nom: string, prenom: string] }>();

const nom = ref('');
const prenom = ref('');
const erreurs = reactive<{ nom?: string; prenom?: string }>({});

function preRemplir() {
  nom.value = props.identite.nom;
  prenom.value = props.identite.prenom;
  erreurs.nom = undefined;
  erreurs.prenom = undefined;
}

function valider() {
  erreurs.prenom = prenom.value.trim() ? undefined : 'Le prénom est obligatoire.';
  erreurs.nom = nom.value.trim() ? undefined : 'Le nom est obligatoire.';
  if (erreurs.nom || erreurs.prenom) return;
  emit('participer', nom.value.trim(), prenom.value.trim());
}
</script>

<style scoped>
.modal__titre { margin-top: var(--space-3); font-size: var(--text-2xl); }
</style>
