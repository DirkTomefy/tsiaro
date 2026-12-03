<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="`/evenements/${id}`" text="" />
        </ion-buttons>
        <ion-title>Photos</ion-title>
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
          <span class="nb-badge nb-badge--accent">{{ evenement.titre }}</span>
          <h1 class="nb-title photos__titre">Les photos</h1>

          <!-- Ajout : réservé aux participants (le créateur en est un) -->
          <section v-if="!chargementParticipation" class="photos__ajout">
            <template v-if="estParticipant">
              <p class="photos__ajout-texte">Partagez vos meilleurs moments</p>
              <div class="photos__ajout-boutons">
                <ion-button :disabled="envoiEnCours" @click="ajouterPhoto('camera')">
                  <ion-icon slot="start" :icon="cameraOutline" />
                  Prendre
                </ion-button>
                <ion-button fill="outline" :disabled="envoiEnCours" @click="ajouterPhoto('galerie')">
                  <ion-icon slot="start" :icon="imageOutline" />
                  Importer
                </ion-button>
              </div>
            </template>
            <template v-else>
              <p class="photos__ajout-texte">Participez à l'événement pour ajouter vos photos.</p>
              <ion-button expand="block" @click="router.push({ name: 'evenement-detail', params: { id } })">
                <ion-icon slot="start" :icon="personAddOutline" />
                Participer
              </ion-button>
            </template>
          </section>

          <!-- Affichage : toutes les photos, ou regroupées par personne -->
          <ion-segment v-model="vue" class="photos__filtre">
            <ion-segment-button value="toutes"><ion-label>Toutes</ion-label></ion-segment-button>
            <ion-segment-button value="personne"><ion-label>Par personne</ion-label></ion-segment-button>
          </ion-segment>

          <p v-if="chargementPhotos" class="nb-muted">Chargement des photos...</p>

          <div v-else-if="!photos.length" class="nb-empty">
            <div class="nb-icon-bubble" aria-hidden="true">
              <ion-icon :icon="imagesOutline" />
            </div>
            <h3>Aucune photo pour l'instant</h3>
            <p class="nb-muted">Les photos envoyées par les participants apparaîtront ici.</p>
          </div>

          <GaleriePhotos v-else-if="vue === 'toutes'" :photos="photos" />

          <template v-else>
            <section v-for="groupe in photosParPersonne" :key="groupe.auteurUid" class="photos__personne">
              <h2 class="photos__auteur">
                <span class="photos__initiale" aria-hidden="true">{{ initiale(groupe.auteurNom) }}</span>
                <span class="photos__auteur-nom">{{ groupe.auteurNom }}</span>
                <span class="photos__nombre">
                  {{ groupe.photos.length }} photo{{ groupe.photos.length > 1 ? 's' : '' }}
                </span>
              </h2>
              <GaleriePhotos :photos="groupe.photos" />
            </section>
          </template>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonIcon,
  IonContent, IonSegment, IonSegmentButton, IonLabel,
} from '@ionic/vue';
import {
  alertCircleOutline, cameraOutline, imageOutline, imagesOutline, personAddOutline,
} from 'ionicons/icons';
import GaleriePhotos from '@/components/GaleriePhotos.vue';
import { useEvenement } from '@/composables/useEvenement';
import { useParticipation } from '@/composables/useParticipation';
import { usePhotos } from '@/composables/usePhotos';
import { useEnvoiPhoto } from '@/composables/useEnvoiPhoto';

const props = defineProps<{ id: string }>();
const router = useRouter();

const { evenement, chargement } = useEvenement(props.id);
const { estParticipant, monNom, chargement: chargementParticipation } = useParticipation(props.id, evenement);
const { photos, photosParPersonne, chargement: chargementPhotos } = usePhotos(props.id);
const { envoiEnCours, ajouterPhoto } = useEnvoiPhoto(props.id, monNom);

const vue = ref<'toutes' | 'personne'>('toutes');

function initiale(nom: string): string {
  return nom.trim().charAt(0).toUpperCase() || '?';
}
</script>

<style scoped src="@/theme/views/evenements/EvenementPhotosPage.css"></style>
