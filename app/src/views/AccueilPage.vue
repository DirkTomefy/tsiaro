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
            <!-- Carte = zone « ouvrir » + pied avec l'action Partager (2 boutons frères, jamais imbriqués) -->
            <li v-for="evt in evenements" :key="evt.id" class="nb-card accueil__carte">
              <button type="button" class="accueil__ouvrir" @click="ouvrir(evt.id)">
                <!-- Pavé date façon calendrier : la date prévue se lit au premier coup d'œil -->
                <time class="accueil__date" :datetime="evt.date.toDate().toISOString()">
                  <span class="accueil__date-petit">{{ jourSemaine(evt.date) }}</span>
                  <span class="accueil__date-jour">{{ evt.date.toDate().getDate() }}</span>
                  <span class="accueil__date-petit">{{ mois(evt.date) }}</span>
                </time>
                <!-- Infos empilées (une par ligne) : rendu identique quelle que soit la longueur -->
                <span class="accueil__infos">
                  <h3 class="accueil__titre">{{ evt.titre }}</h3>
                  <span class="accueil__ligne">
                    <ion-icon :icon="timeOutline" aria-hidden="true" />
                    {{ compteARebours(evt.date.toDate()) }}
                  </span>
                  <span v-if="evt.lieu" class="accueil__ligne">
                    <ion-icon :icon="locationOutline" aria-hidden="true" />
                    <span class="accueil__texte-coupe">{{ evt.lieu }}</span>
                  </span>
                </span>
                <ion-icon class="accueil__chevron" :icon="chevronForwardOutline" aria-hidden="true" />
              </button>
              <div class="accueil__pied">
                <span class="nb-badge nb-badge--accent">{{ libelleType(evt.type) }}</span>
                <ion-button
                  fill="outline"
                  size="small"
                  :aria-label="`Copier le lien de ${evt.titre}`"
                  @click="copierLien(evt.id)"
                >
                  <ion-icon slot="start" :icon="shareSocialOutline" />
                  Partager
                </ion-button>
              </div>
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
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonIcon, IonContent,
} from '@ionic/vue';
import {
  addOutline, arrowForwardOutline, calendarOutline, chevronForwardOutline, locationOutline,
  shareSocialOutline, timeOutline,
} from 'ionicons/icons';
import type { Timestamp } from 'firebase/firestore';
import { useMesEvenements } from '@/composables/useMesEvenements';
import { useCopieLien } from '@/composables/usePartage';
import { TYPEEVENEMENTS, type TypeEvenement } from '@/types/tsiaro';
import { compteARebours } from '@/utils/date';

const router = useRouter();

const { evenements, chargement } = useMesEvenements();
const { copierLien } = useCopieLien();

function goToCreate() {
  router.push({ name: 'evenement-nouveau' });
}

function ouvrir(id: string) {
  router.push({ name: 'evenement-detail', params: { id } });
}

function libelleType(type: TypeEvenement): string {
  return TYPEEVENEMENTS.find((t) => t.value === type)?.label ?? type;
}

function jourSemaine(date: Timestamp): string {
  return date.toDate().toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '');
}

function mois(date: Timestamp): string {
  return date.toDate().toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '');
}
</script>

<style scoped src="@/theme/views/AccueilPage.css"></style>
