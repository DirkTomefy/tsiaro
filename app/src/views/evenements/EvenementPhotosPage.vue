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
      <div class="nb-container photos__conteneur">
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

          <p v-if="chargementPhotos" class="nb-muted photos__info">Chargement des photos...</p>

          <div v-else-if="!photos.length" class="nb-empty photos__info">
            <div class="nb-icon-bubble" aria-hidden="true">
              <ion-icon :icon="imagesOutline" />
            </div>
            <h3>Aucune photo pour l'instant</h3>
            <p class="nb-muted">Les photos envoyées par les participants apparaîtront ici.</p>
          </div>

          <template v-else>
            <!-- Choix des personnes affichées (cases à cocher) -->
            <fieldset class="photos__filtre">
              <legend class="photos__filtre-titre">Afficher les photos de</legend>
              <ul class="nb-choix">
                <li class="photos__filtre-tous">
                  <ion-checkbox label-placement="end" :checked="tousAffiches"
                    :indeterminate="!tousAffiches && groupesAffiches.length > 0" @ion-change="basculerTous">
                    Tous
                  </ion-checkbox>
                </li>
                <li v-for="groupe in photosParPersonne" :key="groupe.auteurUid">
                  <ion-checkbox label-placement="end" :checked="estAffiche(groupe.auteurUid)"
                    @ion-change="basculer(groupe.auteurUid)">
                    {{ prenom(groupe.auteurNom) }}
                  </ion-checkbox>
                </li>
              </ul>
            </fieldset>

            <p v-if="!groupesAffiches.length" class="nb-muted photos__info">Cochez au moins une personne.</p>

            <!-- Toujours regroupées par personne, avec le nombre de photos en badge -->
            <section v-for="groupe in groupesAffiches" :key="groupe.auteurUid" class="photos__personne"
              :class="{ 'photos__personne--solo': groupe.photos.length === 1 }">
              <h2 class="photos__auteur">
                <span class="photos__initiale" aria-hidden="true">{{ initiale(groupe.auteurNom) }}</span>
                <span class="photos__auteur-nom">{{ groupe.auteurNom }}</span>
                <span class="nb-badge nb-badge--sm photos__nombre">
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
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonIcon,
  IonContent, IonCheckbox,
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
const {
  photos, photosParPersonne, groupesAffiches, chargement: chargementPhotos,
  estAffiche, tousAffiches, basculer, basculerTous,
} = usePhotos(props.id);
const { envoiEnCours, ajouterPhoto } = useEnvoiPhoto(evenement, monNom);

/** Prénom seul dans le filtre (« Jean Rakoto » → « Jean ») : pilules courtes, pas de débordement. */
function prenom(nom: string): string {
  return nom.trim().split(/\s+/)[0] || nom;
}

function initiale(nom: string): string {
  return nom.trim().charAt(0).toUpperCase() || '?';
}
</script>

<style scoped src="@/theme/views/evenements/EvenementPhotosPage.css"></style>
