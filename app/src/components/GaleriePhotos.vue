<template>
  <ul class="galerie">
    <li v-for="(photo, i) in photos" :key="photo.id">
      <button type="button" class="galerie__miniature" :aria-label="`Agrandir la photo de ${photo.auteurNom}`"
        @click="indexSelection = i">
        <img :src="photo.image" :alt="`Photo de ${photo.auteurNom}`" loading="lazy" />
      </button>
    </li>
  </ul>

  <!-- Photo en plein écran -->
  <ion-modal :is-open="!!selection" class="galerie__modal" @did-dismiss="fermer">
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ selection?.auteurNom }}</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Fermer" @click="fermer">
            <ion-icon slot="icon-only" :icon="closeOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div v-if="selection" class="galerie__plein-ecran"
        @touchstart.passive="debutGlisser" @touchend="finGlisser">
        <img :src="selection.image" :alt="`Photo de ${selection.auteurNom}`" />
        <!-- Précédent / suivant : icônes seules, glisser du doigt ou flèches du clavier -->
        <nav v-if="photos.length > 1" class="galerie__nav" aria-label="Navigation entre les photos">
          <button type="button" class="galerie__fleche" aria-label="Photo précédente"
            :disabled="indexSelection === 0" @click="precedente">
            <ion-icon :icon="chevronBackOutline" aria-hidden="true" />
          </button>
          <button type="button" class="galerie__fleche" aria-label="Photo suivante"
            :disabled="indexSelection === photos.length - 1" @click="suivante">
            <ion-icon :icon="chevronForwardOutline" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent,
} from '@ionic/vue';
import { chevronBackOutline, chevronForwardOutline, closeOutline } from 'ionicons/icons';
import type { Photo } from '@/types/tsiaro';

const props = defineProps<{ photos: Photo[] }>();

/** Index de la photo ouverte en plein écran (null = fermé). */
const indexSelection = ref<number | null>(null);
const selection = computed(() =>
  indexSelection.value === null ? null : props.photos[indexSelection.value] ?? null,
);

function fermer() {
  indexSelection.value = null;
}
function precedente() {
  if (indexSelection.value !== null && indexSelection.value > 0) indexSelection.value--;
}
function suivante() {
  if (indexSelection.value !== null && indexSelection.value < props.photos.length - 1) indexSelection.value++;
}

// Glisser du doigt : vers la gauche = suivante, vers la droite = précédente
const SEUIL_GLISSER = 50;
let departX: number | null = null;
function debutGlisser(e: TouchEvent) {
  departX = e.touches[0]?.clientX ?? null;
}
function finGlisser(e: TouchEvent) {
  if (departX === null) return;
  const dx = (e.changedTouches[0]?.clientX ?? departX) - departX;
  departX = null;
  if (dx <= -SEUIL_GLISSER) suivante();
  else if (dx >= SEUIL_GLISSER) precedente();
}

// Flèches du clavier (ordinateur) tant que le plein écran est ouvert
function onTouche(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') precedente();
  else if (e.key === 'ArrowRight') suivante();
}
watch(indexSelection, (index, ancien) => {
  if (index !== null && ancien === null) window.addEventListener('keydown', onTouche);
  else if (index === null) window.removeEventListener('keydown', onTouche);
});
onBeforeUnmount(() => window.removeEventListener('keydown', onTouche));

</script>

<style scoped src="@/theme/components/GaleriePhotos.css"></style>
