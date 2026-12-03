<template>
  <ul class="galerie">
    <li v-for="photo in photos" :key="photo.id">
      <button type="button" class="galerie__miniature" :aria-label="`Agrandir la photo de ${photo.auteurNom}`"
        @click="selection = photo">
        <img :src="photo.image" :alt="`Photo de ${photo.auteurNom}`" loading="lazy" />
      </button>
    </li>
  </ul>

  <!-- Photo en plein écran -->
  <ion-modal :is-open="!!selection" class="galerie__modal" @did-dismiss="selection = null">
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ selection?.auteurNom }}</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Fermer" @click="selection = null">
            <ion-icon slot="icon-only" :icon="closeOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div v-if="selection" class="galerie__plein-ecran">
        <img :src="selection.image" :alt="`Photo de ${selection.auteurNom}`" />
        <p class="galerie__legende">{{ formaterDate(selection) }}</p>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent,
} from '@ionic/vue';
import { closeOutline } from 'ionicons/icons';
import type { Photo } from '@/types/tsiaro';

defineProps<{ photos: Photo[] }>();

const selection = ref<Photo | null>(null);

function formaterDate(photo: Photo): string {
  return photo.creeLe?.toDate().toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) ?? '';
}
</script>

<style scoped src="@/theme/components/GaleriePhotos.css"></style>
