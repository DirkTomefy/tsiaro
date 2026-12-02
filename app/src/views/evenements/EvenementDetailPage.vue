<template>
  <ion-page>
    <ion-header>
      <ion-toolbar class="detail__toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/accueil" text="" />
        </ion-buttons>
        <ion-title>Détails de l'événement</ion-title>
        <!-- Accès direct aux photos, toujours visible : le header reste fixe au scroll -->
        <ion-buttons v-if="evenement" slot="end">
          <ion-button class="detail__photos" fill="solid" aria-label="Voir les photos" @click="voirPhotos">
            <ion-icon slot="icon-only" :icon="imagesOutline" />
          </ion-button>
        </ion-buttons>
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
          <section class="nb-card nb-hero detail__entete">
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

          <dl class="detail__infos">
            <div class="detail__info detail__info--date">
              <dt class="detail__label">
                <ion-icon :icon="calendarOutline" aria-hidden="true" /> Date
              </dt>
              <dd class="detail__valeur">{{ formaterDate(evenement.date) }}</dd>
            </div>
            <div class="detail__info detail__info--lieu">
              <dt class="detail__label">
                <ion-icon :icon="locationOutline" aria-hidden="true" /> Lieu
              </dt>
              <dd class="detail__valeur">{{ evenement.lieu || 'Non précisé' }}</dd>
            </div>
          </dl>

          <section class="nb-section">
            <h2 class="nb-subtitle">À propos</h2>
            <div class="detail__description">
              <p v-if="evenement.description">{{ evenement.description }}</p>
              <p v-else class="nb-muted">Aucune description pour cet événement.</p>
            </div>
          </section>

          <section class="nb-section">
            <h2 class="nb-subtitle">Partager</h2>
            <p class="nb-muted">Envoyez ce lien aux invités pour qu'ils rejoignent l'événement.</p>
            <div class="detail__lien">
              <ion-icon :icon="linkOutline" aria-hidden="true" />
              <span>{{ lien }}</span>
            </div>
            <div class="detail__partage">
              <ion-button fill="outline" @click="copier">
                <ion-icon slot="start" :icon="copyOutline" />
                Copier
              </ion-button>
              <ion-button v-if="peutPartager" @click="partager">
                <ion-icon slot="start" :icon="shareSocialOutline" />
                Partager
              </ion-button>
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
  alertCircleOutline, calendarOutline, copyOutline, imagesOutline, linkOutline, locationOutline,
  personCircleOutline, shareSocialOutline,
} from 'ionicons/icons';
import type { Timestamp } from 'firebase/firestore';
import { useEvenement } from '@/composables/useEvenement';
import { usePartage } from '@/composables/usePartage';
import { TYPEEVENEMENTS, type TypeEvenement } from '@/types/tsiaro';
import { joursAvant } from '@/utils/date';

const props = defineProps<{ id: string }>();
const router = useRouter();

const { evenement, chargement } = useEvenement(props.id);
const { lien, peutPartager, copier, partager } = usePartage(props.id, () => evenement.value?.titre ?? 'Événement');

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

<style scoped src="@/theme/views/evenements/EvenementDetailPage.css"></style>
