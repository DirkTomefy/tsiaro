<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Accueil</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="goToCreate">
            <ion-icon slot="start" :icon="addOutline" />
            Créer
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div class="nb-container">
        <section class="nb-card nb-card--secondary nb-hero nb-confetti">
          <span class="nb-badge nb-badge--tilt">Bienvenue</span>
          <h1 class="nb-title nb-title--hero">Organisez vos événements <span class="nb-mark">simplement</span>.</h1>
          <p class="nb-lead">Retrouvez vos événements et partagez vos meilleurs moments.</p>
          <ion-button @click="goToCreate">
            Créer un événement
            <ion-icon slot="end" :icon="arrowForwardOutline" />
          </ion-button>
        </section>

        <section class="nb-section">
          <h2 class="nb-subtitle">Vos événements</h2>
          <p class="nb-muted">Vos événements apparaîtront ici.</p>

          <div class="nb-empty">
            <div class="nb-icon-bubble" aria-hidden="true">
              <ion-icon :icon="calendarOutline" />
            </div>
            <h3>Aucun événement pour le moment</h3>
            <p class="nb-muted">Créez votre premier événement pour commencer.</p>
            <ion-button fill="outline" @click="goToCreate">Créer un événement</ion-button>
          </div>
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonIcon, IonContent,
} from '@ionic/vue';
import { addOutline, arrowForwardOutline, calendarOutline } from 'ionicons/icons';

const router = useRouter();

function goToCreate() {
  router.push({ name: 'evenement-nouveau' });
}
</script>
