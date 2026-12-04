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
          <ion-button aria-label="Se déconnecter" @click="seDeconnecter">
            <ion-icon slot="icon-only" :icon="logOutOutline" />
          </ion-button>
          <!-- Cloche : accès aux notifications depuis le haut, avec le nombre de non lues -->
          <ion-button class="accueil__cloche" aria-label="Notifications" @click="router.push({ name: 'notifications' })">
            <ion-icon slot="icon-only" :icon="notificationsOutline" />
            <ion-badge v-if="nonLues.length" class="nb-pastille accueil__cloche-pastille">
              {{ nonLues.length > 9 ? '9+' : nonLues.length }}
            </ion-badge>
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
          <div class="accueil__hero-actions">
            <ion-button @click="goToCreate">
              Créer un événement
              <ion-icon slot="end" :icon="arrowForwardOutline" />
            </ion-button>
            <ion-button fill="outline" @click="scannerQrInvitation">
              <ion-icon slot="start" :icon="qrCodeOutline" />
              Scanner un QR code
            </ion-button>
          </div>
        </section>

        <section class="nb-section">
          <h2 class="nb-subtitle">Vos événements</h2>
          <p class="nb-muted">Ceux que vous organisez et ceux où vous êtes invité.</p>

          <p v-if="!evenements.length && etat === 'chargement'" class="nb-muted">Chargement...</p>

          <!-- Deux menus : rôle (à moi / invité) puis date (à venir / terminés) -->
          <template v-else-if="evenements.length">
            <div v-if="alerteReseau" class="accueil__reseau" role="status">
              <ion-icon :icon="alerteReseau.icone" aria-hidden="true" />
              <p>{{ alerteReseau.titre }} : la liste n'est peut-être pas à jour.</p>
              <ion-button fill="outline" size="small" @click="recharger">Réessayer</ion-button>
            </div>

            <div class="accueil__filtres">
              <ion-segment v-model="filtreRole" class="nb-segment" aria-label="Filtrer par rôle">
                <ion-segment-button v-for="f in FILTRES_ROLE" :key="f.valeur" :value="f.valeur">
                  <ion-label>{{ f.label }}</ion-label>
                </ion-segment-button>
              </ion-segment>
              <ion-segment v-model="filtre" class="nb-segment nb-segment--secondaire" aria-label="Filtrer par date">
                <ion-segment-button v-for="f in FILTRES" :key="f.valeur" :value="f.valeur">
                  <ion-label>{{ f.label }}</ion-label>
                </ion-segment-button>
              </ion-segment>
            </div>

            <p v-if="!evenementsFiltres.length" class="nb-muted accueil__vide">
              Aucun événement pour ces filtres.
            </p>

            <ul v-else class="nb-list accueil__liste">
              <!-- Carte = zone « ouvrir » + pied avec l'action Partager (2 boutons frères, jamais imbriqués) -->
              <li
                v-for="evt in evenementsFiltres"
                :key="evt.id"
                class="nb-card accueil__carte"
                :class="{ 'accueil__carte--terminee': estTermine(evt) }"
              >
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
                  <span class="accueil__etiquettes">
                    <span class="nb-badge nb-badge--sm nb-badge--accent">{{ libelleType(evt.type) }}</span>
                    <span v-if="!estAMoi(evt)" class="nb-badge nb-badge--sm">Invité</span>
                  </span>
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
          </template>

          <div v-else-if="alerteReseau" class="nb-empty" role="status">
            <div class="nb-icon-bubble" aria-hidden="true">
              <ion-icon :icon="alerteReseau.icone" />
            </div>
            <h3>{{ alerteReseau.titre }}</h3>
            <p class="nb-muted">{{ alerteReseau.message }}</p>
            <ion-button fill="outline" @click="recharger">Réessayer</ion-button>
          </div>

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
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonIcon, IonContent, IonSegment, IonSegmentButton, IonLabel, IonBadge,
} from '@ionic/vue';
import {
  alertCircleOutline, arrowForwardOutline, calendarOutline, cellularOutline, cloudOfflineOutline, chevronForwardOutline, locationOutline, qrCodeOutline,
  logOutOutline, notificationsOutline, shareSocialOutline, timeOutline,
} from 'ionicons/icons';
import type { Timestamp } from 'firebase/firestore';
import { useScannerInvitation } from '@/composables/useScannerInvitation';
import { useMesEvenements } from '@/composables/useMesEvenements';
import { useCopieLien } from '@/composables/usePartage';
import { useNotifications } from '@/composables/useNotifications';
import { seDeconnecter } from '@/composables/useConnexion';
import { TYPEEVENEMENTS, type TypeEvenement } from '@/types/tsiaro';
import { compteARebours } from '@/utils/date';

const router = useRouter();

const { evenements, evenementsFiltres, filtre, filtreRole, estAMoi, estTermine, etat, recharger } = useMesEvenements();

const ALERTES_RESEAU = {
  'hors-ligne': {
    icone: cloudOfflineOutline,
    titre: 'Pas de connexion',
    message: 'Activez le Wi-Fi ou les données mobiles pour voir vos événements.',
  },
  'connexion-faible': {
    icone: cellularOutline,
    titre: 'Connexion faible',
    message: 'Le serveur ne répond pas. Vérifiez votre réseau, puis réessayez.',
  },
  erreur: {
    icone: alertCircleOutline,
    titre: 'Chargement impossible',
    message: "Vos événements n'ont pas pu être chargés. Réessayez.",
  },
} as const;

const alerteReseau = computed(() =>
  etat.value === 'a-jour' || etat.value === 'chargement' ? null : ALERTES_RESEAU[etat.value]
);

const FILTRES_ROLE = [
  { valeur: 'tous', label: 'Tous' },
  { valeur: 'moi', label: 'À moi' },
  { valeur: 'invite', label: 'Invité' },
] as const;

const FILTRES = [
  { valeur: 'tous', label: 'Tous' },
  { valeur: 'a-venir', label: 'À venir' },
  { valeur: 'termines', label: 'Terminés' },
] as const;
const { copierLien } = useCopieLien();
const { nonLues } = useNotifications();
const { scanner: scannerQrInvitation } = useScannerInvitation();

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
