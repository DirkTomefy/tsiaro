<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>
          <span class="brand">
            <img class="brand__logo" src="/logo.svg" alt="" />
            Tsiaro
          </span>
        </ion-title>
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
          <p class="nb-muted">Vos événements seront ici.</p>

          <p v-if="chargement" class="nb-muted">Chargement...</p>

          <ul v-else-if="evenements.length" class="nb-list">
            <li v-for="evt in evenements" :key="evt.id">
              <button type="button" class="nb-card nb-card--link nb-event" @click="ouvrir(evt.id)">
                <span class="nb-badge nb-badge--accent">{{ libelleType(evt.type) }}</span>
                <h3>{{ evt.titre }}</h3>
                <p class="nb-meta">
                  <span><ion-icon :icon="calendarOutline" aria-hidden="true" /> {{ formaterDate(evt.date) }}</span>
                  <span v-if="evt.lieu"><ion-icon :icon="locationOutline" aria-hidden="true" /> {{ evt.lieu }}</span>
                </p>
              </button>
            </li>
          </ul>

          <div v-else class="nb-empty">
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
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonIcon, IonContent, onIonViewWillEnter, onIonViewWillLeave,
} from '@ionic/vue';
import { addOutline, arrowForwardOutline, calendarOutline, locationOutline } from 'ionicons/icons';
import type { Timestamp, Unsubscribe } from 'firebase/firestore';
import { auth } from '@/services/firebase';
import { ecouterMesEvenements, type EvenementAvecId } from '@/services/evenements';
import { TYPEEVENEMENTS, type TypeEvenement } from '@/types/tsiaro';

const router = useRouter();

const evenements = ref<EvenementAvecId[]>([]);
const chargement = ref(true);
let desabonner: Unsubscribe | null = null;

onIonViewWillEnter(() => {
  const uid = auth.currentUser?.uid;
  if (!uid || desabonner) return;
  desabonner = ecouterMesEvenements(uid, (liste) => {
    evenements.value = [...liste].sort((a, b) => a.date.toMillis() - b.date.toMillis());
    chargement.value = false;
  });
});

onIonViewWillLeave(() => {
  desabonner?.();
  desabonner = null;
});

function goToCreate() {
  router.push({ name: 'evenement-nouveau' });
}

function ouvrir(id: string) {
  router.push({ name: 'evenement-detail', params: { id } });
}

function libelleType(type: TypeEvenement): string {
  return TYPEEVENEMENTS.find((t) => t.value === type)?.label ?? type;
}

function formaterDate(date: Timestamp): string {
  return date.toDate().toLocaleDateString('fr-FR', { dateStyle: 'medium' });
}
</script>

<style scoped>
.brand { display: inline-flex; align-items: center; gap: 10px; }
.brand__logo { width: 34px; height: 34px; display: block; }
</style>
