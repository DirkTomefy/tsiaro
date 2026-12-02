<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/accueil" text="" />
        </ion-buttons>
        <ion-title>Événement</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div class="nb-container">
        <p v-if="chargement" class="nb-muted">Chargement...</p>

        <div v-else-if="!evenement" class="nb-empty">
          <div class="nb-icon-bubble" aria-hidden="true">
            <ion-icon :icon="alertCircleOutline" />
          </div>
          <h3>Événement introuvable</h3>
          <p class="nb-muted">Cet événement n'existe pas ou a été supprimé.</p>
          <ion-button fill="outline" @click="router.replace('/accueil')">Retour à l'accueil</ion-button>
        </div>

        <template v-else>
          <!-- En-tête : fond blanc pour garder un bon contraste -->
          <section class="nb-card nb-hero">
            <div class="detail__badges">
              <span class="nb-badge nb-badge--accent">{{ libelleType(evenement.type) }}</span>
              <span class="nb-badge nb-badge--primary">{{ compteARebours(evenement.date) }}</span>
            </div>
            <h1 class="nb-title">{{ evenement.titre }}</h1>
            <p class="detail__orga">
              <ion-icon :icon="personCircleOutline" aria-hidden="true" />
              Organisé par <strong>{{ evenement.createurNom }}</strong>
            </p>
          </section>

          <!-- Infos clés : une carte par info, icône en bulle -->
          <section class="detail__infos">
            <div class="nb-card detail__info">
              <div class="nb-icon-bubble detail__bulle detail__bulle--jaune" aria-hidden="true">
                <ion-icon :icon="calendarOutline" />
              </div>
              <div>
                <p class="detail__label">Date</p>
                <p class="detail__valeur">{{ formaterDate(evenement.date) }}</p>
              </div>
            </div>

            <div class="nb-card detail__info">
              <div class="nb-icon-bubble detail__bulle detail__bulle--ciel" aria-hidden="true">
                <ion-icon :icon="locationOutline" />
              </div>
              <div>
                <p class="detail__label">Lieu</p>
                <p class="detail__valeur">{{ evenement.lieu || 'Non précisé' }}</p>
              </div>
            </div>
          </section>

          <section class="nb-section">
            <h2 class="nb-subtitle">À propos</h2>
            <div class="nb-card detail__description">
              <p v-if="evenement.description">{{ evenement.description }}</p>
              <p v-else class="nb-muted">Aucune description pour cet événement.</p>
            </div>
          </section>

          <section class="nb-section">
            <ion-button expand="block" @click="voirPhotos">
              <ion-icon slot="start" :icon="imagesOutline" />
              Voir les photos
            </ion-button>
          </section>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonButton, IonIcon, IonContent,
} from '@ionic/vue';
import {
  alertCircleOutline, calendarOutline, imagesOutline, locationOutline, personCircleOutline,
} from 'ionicons/icons';
import type { Timestamp } from 'firebase/firestore';
import { useEvenement } from '@/composables/useEvenement';
import { TYPEEVENEMENTS, type TypeEvenement } from '@/types/tsiaro';
import { joursAvant } from '@/utils/date';

const props = defineProps<{ id: string }>();
const router = useRouter();

const { evenement, chargement } = useEvenement(props.id);

function voirPhotos() {
  router.push({ name: 'evenement-photos', params: { id: props.id } });
}

function libelleType(type: TypeEvenement): string {
  return TYPEEVENEMENTS.find((t) => t.value === type)?.label ?? type;
}

function formaterDate(date: Timestamp): string {
  return date.toDate().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

function compteARebours(date: Timestamp): string {
  const jours = joursAvant(date.toDate());
  if (jours === 0) return "Aujourd'hui";
  if (jours === 1) return 'Demain';
  if (jours > 1) return `Dans ${jours} jours`;
  return 'Terminé';
}
</script>

<style scoped>
.detail__badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

/* Le titre ne passe pas sous le cercle décoratif de .nb-hero */
.nb-hero .nb-title { padding-right: 72px; }

.detail__orga {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  color: var(--color-text);
}
.detail__orga ion-icon { font-size: 22px; }

.detail__infos {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-6);
}
@media (min-width: 520px) {
  .detail__infos { grid-template-columns: 1fr 1fr; }
}

.detail__info {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
}

.detail__bulle {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  font-size: 22px;
}
.detail__bulle--jaune { background: var(--color-secondary); }
.detail__bulle--ciel { background: var(--color-sky); }

.detail__label {
  margin: 0;
  font-size: var(--text-xs);
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.detail__valeur {
  margin: var(--space-1) 0 0;
  font-weight: 700;
  color: var(--color-text);
}
.detail__valeur::first-letter { text-transform: uppercase; }

.nb-section > .nb-subtitle { margin-bottom: var(--space-4); }

.detail__description p {
  margin: 0;
  line-height: 1.6;
  white-space: pre-line;
  color: var(--color-text);
}
.detail__description p.nb-muted { color: var(--color-muted); }
</style>
