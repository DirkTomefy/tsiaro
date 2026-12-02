<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />

      <!-- Onglets générés depuis la liste ONGLETS : ajouter un onglet = ajouter une ligne -->
      <ion-tab-bar slot="bottom">
        <ion-tab-button v-for="onglet in ONGLETS" :key="onglet.tab" :tab="onglet.tab" :href="onglet.href">
          <ion-icon :icon="onglet.icone" />
          <ion-label>{{ onglet.label }}</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonTabs,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
} from '@ionic/vue';
import { homeOutline, addCircleOutline } from 'ionicons/icons';

const ONGLETS = [
  { tab: 'accueil', href: '/accueil', label: 'Accueil', icone: homeOutline },
  { tab: 'nouveau', href: '/evenements/nouveau', label: 'Créer', icone: addCircleOutline },
] as const;
</script>
