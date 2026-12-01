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
      <section class="welcome">
        <p class="eyebrow">BIENVENUE</p>
        <h1>Organisez vos événements simplement.</h1>
        <p>Retrouvez vos événements et partagez vos meilleurs moments.</p>
        <ion-button @click="goToCreate">
          Créer un événement
          <ion-icon slot="end" :icon="arrowForwardOutline" />
        </ion-button>
      </section>

      <section class="section-heading">
        <h2>Vos événements</h2>
        <ion-text color="medium"><small>Vos événements apparaîtront ici.</small></ion-text>
      </section>

      <ion-card class="empty-card">
        <ion-card-content>
          <ion-icon :icon="calendarOutline" class="empty-icon" />
          <h3>Aucun événement pour le moment</h3>
          <p>Créez votre premier événement pour commencer.</p>
          <ion-button fill="outline" @click="goToCreate">Créer un événement</ion-button>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonIcon, IonContent, IonText, IonCard, IonCardContent,
} from '@ionic/vue';
import { addOutline, arrowForwardOutline, calendarOutline } from 'ionicons/icons';

const router = useRouter();

function goToCreate() {
  router.push({ name: 'evenement-nouveau' });
}
</script>

<style scoped>
.welcome {
  padding: 28px 22px;
  border-radius: 20px;
  background: var(--ion-color-light);
}
.eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: var(--ion-color-primary);
}
.welcome h1 { font-size: 27px; line-height: 1.2; font-weight: 750; }
.welcome p { color: var(--ion-color-medium); line-height: 1.5; }
.section-heading { margin: 30px 2px 12px; }
.section-heading h2 { font-size: 19px; margin-bottom: 5px; }
.empty-card { margin: 0; text-align: center; box-shadow: none; border: 1px dashed var(--ion-color-medium); }
.empty-card h3 { font-size: 17px; }
.empty-card p { color: var(--ion-color-medium); }
.empty-icon { font-size: 38px; color: var(--ion-color-medium); }
</style>
