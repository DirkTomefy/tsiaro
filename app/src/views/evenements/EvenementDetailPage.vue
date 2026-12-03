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
          <ion-button class="detail__photos" aria-label="Voir les photos" @click="voirPhotos">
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
          <!-- Carte d'en-tête : tout ce qui décrit l'événement -->
          <section class="nb-card detail__entete">
            <div class="detail__badges">
              <span class="nb-badge nb-badge--accent">{{ libelleType(evenement.type) }}</span>
              <span class="nb-badge nb-badge--primary">{{ compteARebours(evenement.date.toDate()) }}</span>
            </div>
            <h1 class="nb-title">{{ evenement.titre }}</h1>
            <p class="detail__orga">
              <ion-icon :icon="personCircleOutline" aria-hidden="true" />
              Organisé par <strong>{{ evenement.createurNom }}</strong>
            </p>
            <div class="detail__gestion">
              <ion-button class="detail__voir-photos" fill="outline" size="small" @click="voirPhotos">
                <ion-icon slot="start" :icon="imagesOutline" />
                Photos
              </ion-button>
              <!-- Modification et suppression réservées au créateur -->
              <template v-if="estCreateur">
                <ion-button class="detail__modifier" fill="outline" size="small" @click="modifier">
                  <ion-icon slot="start" :icon="createOutline" />
                  Modifier
                </ion-button>
                <ion-button
                  class="detail__supprimer"
                  fill="outline"
                  size="small"
                  aria-label="Supprimer l'événement"
                  @click="onSupprimer"
                >
                  <ion-icon slot="icon-only" :icon="trashOutline" />
                </ion-button>
              </template>
            </div>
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

          <!-- Invitation : bouton Participer pour un invité -->
          <section v-if="!chargementParticipation && !estParticipant" class="detail__participer">
            <div class="detail__invitation">
              <h2 class="nb-subtitle">Vous êtes invité !</h2>
              <p>Rejoignez l'événement pour envoyer vos photos et voir celles des autres.</p>
              <ion-button expand="block" @click="modalParticiper = true">
                <ion-icon slot="start" :icon="personAddOutline" />
                Participer
              </ion-button>
            </div>
          </section>

          <!-- Détails repliable : description + statut de participation -->
          <details
            v-if="evenement.description || (!chargementParticipation && estParticipant)"
            class="detail__details"
          >
            <summary class="detail__details-titre">
              Détails
              <ion-icon class="detail__details-fleche" :icon="caretDown" aria-hidden="true" />
            </summary>
            <div class="detail__details-corps">
              <p v-if="evenement.description" class="detail__description">{{ evenement.description }}</p>
              <p v-if="!chargementParticipation && estParticipant" class="detail__statut">
                <ion-icon :icon="checkmarkCircleOutline" aria-hidden="true" />
                <span v-if="estCreateur">Vous êtes l'organisateur et participant.</span>
                <span v-else>Vous participez en tant que <strong>{{ monNom }}</strong>.</span>
              </p>
            </div>
          </details>

          <!-- Inviter : repliable, QR code centré (facile à scanner sur téléphone), actions dessous -->
          <details class="detail__details detail__inviter">
            <summary class="detail__details-titre">
              <ion-icon class="detail__inviter-icone" :icon="qrCodeOutline" aria-hidden="true" />
              Inviter
              <ion-icon class="detail__details-fleche" :icon="caretDown" aria-hidden="true" />
            </summary>
            <div class="detail__partage">
              <img
                v-if="qrCode"
                class="detail__qr"
                :src="qrCode"
                :alt="`QR code du lien ${lien}`"
                width="260"
                height="260"
              />
              <p class="nb-muted">Faites scanner le QR code ou envoyez le lien.</p>
              <div class="detail__actions">
                <ion-button fill="outline" @click="copier">
                  <ion-icon slot="start" :icon="copyOutline" />
                  Copier le lien
                </ion-button>
                <ion-button v-if="peutPartager" fill="outline" @click="partager">
                  <ion-icon slot="start" :icon="shareSocialOutline" />
                  Partager
                </ion-button>
              </div>
            </div>
          </details>

          <ion-button
            class="detail__photos-bas"
            expand="block"
            :fill="estParticipant ? 'solid' : 'outline'"
            @click="voirPhotos"
          >
            <ion-icon slot="start" :icon="imagesOutline" />
            {{ estParticipant ? 'Voir et ajouter des photos' : 'Voir les photos' }}
          </ion-button>

          <ModalParticiper
            :ouvert="modalParticiper"
            :titre="evenement.titre"
            :identite="identite"
            @fermer="modalParticiper = false"
            @participer="onParticiper"
          />
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonButton, IonIcon, IonContent, loadingController,
} from '@ionic/vue';
import {
  alertCircleOutline, calendarOutline, checkmarkCircleOutline, copyOutline, createOutline,
  imagesOutline, locationOutline, personAddOutline, personCircleOutline, qrCodeOutline, shareSocialOutline,
  trashOutline,
  caretDown,
} from 'ionicons/icons';
import type { Timestamp } from 'firebase/firestore';
import { useEvenement } from '@/composables/useEvenement';
import { usePartage } from '@/composables/usePartage';
import { useParticipation } from '@/composables/useParticipation';
import { useSuppressionEvenement } from '@/composables/useSuppressionEvenement';
import ModalParticiper from '@/components/ModalParticiper.vue';
import { afficherAlerte } from '@/utils/alerte';
import { TYPEEVENEMENTS, type TypeEvenement } from '@/types/tsiaro';
import { compteARebours } from '@/utils/date';

const props = defineProps<{ id: string }>();
const router = useRouter();

const { evenement, chargement } = useEvenement(props.id);
const { lien, qrCode, peutPartager, copier, partager } = usePartage(props.id, () => evenement.value?.titre ?? 'Événement');

const {
  estCreateur, estParticipant, monNom, identite, chargement: chargementParticipation, participer,
} = useParticipation(props.id, evenement);
const modalParticiper = ref(false);

async function onParticiper(nom: string, prenom: string) {
  const loading = await loadingController.create({ message: 'Inscription...' });
  await loading.present();
  try {
    await participer(nom, prenom);
    modalParticiper.value = false;
    await afficherAlerte(`Bienvenue ${prenom} !`, 'succes');
  } catch (e) {
    console.error(e);
    await afficherAlerte("Impossible de rejoindre l'événement. Réessayez.", 'erreur');
  } finally {
    await loading.dismiss();
  }
}

const { supprimer } = useSuppressionEvenement(props.id);

async function onSupprimer() {
  if (!evenement.value) return;
  if (await supprimer(evenement.value.titre)) router.replace('/accueil');
}

function modifier() {
  router.push({ name: 'evenement-modifier', params: { id: props.id } });
}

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

</script>

<style scoped src="@/theme/views/evenements/EvenementDetailPage.css"></style>
