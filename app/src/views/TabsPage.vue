<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />

      <!-- Onglets générés depuis la liste ONGLETS : ajouter un onglet = ajouter une ligne -->
      <ion-tab-bar slot="bottom">
        <ion-tab-button v-for="onglet in ONGLETS" :key="onglet.tab" :tab="onglet.tab" :href="onglet.href">
          <ion-icon :icon="onglet.icone" />
          <ion-label>{{ onglet.label }}</ion-label>
          <!-- Nombre de notifications non lues sur l'onglet Notifications -->
          <ion-badge v-if="onglet.tab === 'notifications' && nonLues.length" class="nb-pastille">
            {{ nonLues.length > 9 ? '9+' : nonLues.length }}
          </ion-badge>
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
  IonBadge,
} from '@ionic/vue';
import { homeOutline, addCircleOutline, notificationsOutline } from 'ionicons/icons';
import { useNotifications } from '@/composables/useNotifications';

const { nonLues } = useNotifications();

const ONGLETS = [
  { tab: 'accueil', href: '/accueil', label: 'Accueil', icone: homeOutline },
  { tab: 'nouveau', href: '/evenements/nouveau', label: 'Créer', icone: addCircleOutline },
  { tab: 'notifications', href: '/notifications', label: 'Notifications', icone: notificationsOutline },
] as const;
</script>
