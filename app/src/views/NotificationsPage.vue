<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Notifications</ion-title>
        <ion-buttons v-if="nonLues.length" slot="end">
          <ion-button size="small" @click="toutMarquerLu">Tout lire</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div class="nb-container">
        <div v-if="!notifications.length" class="nb-empty">
          <div class="nb-icon-bubble" aria-hidden="true">
            <ion-icon :icon="notificationsOutline" />
          </div>
          <h3>Aucune notification</h3>
          <p class="nb-muted">Vous serez prévenu ici quand quelqu'un rejoint vos événements ou envoie une photo.</p>
        </div>

        <ul v-else class="notifs">
          <li v-for="n in notifications" :key="n.id">
            <!-- Toute la ligne est cliquable : ouvre l'événement concerné -->
            <button type="button" class="notifs__item" :class="{ 'notifs__item--non-lue': !n.lue }" @click="ouvrir(n)">
              <span class="notifs__icone" :class="`notifs__icone--${n.type}`" aria-hidden="true">
                <ion-icon :icon="n.type === 'photo' ? imageOutline : personAddOutline" />
              </span>
              <span class="notifs__texte">
                <span class="notifs__message">{{ texteNotification(n) }}</span>
                <span class="notifs__date">{{ ilYa(n.creeLe.toDate()) }}</span>
              </span>
              <span v-if="!n.lue" class="notifs__point" aria-label="Non lue" />
            </button>
          </li>
        </ul>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent,
  onIonViewWillLeave,
} from '@ionic/vue';
import { imageOutline, notificationsOutline, personAddOutline } from 'ionicons/icons';
import { texteNotification, useNotifications } from '@/composables/useNotifications';
import type { Notification } from '@/types/tsiaro';
import { ilYa } from '@/utils/date';

const router = useRouter();
const { notifications, nonLues, toutMarquerLu } = useNotifications();

// Les non lues restent en évidence pendant la visite, puis passent en « lues » en quittant la page
onIonViewWillLeave(() => {
  toutMarquerLu().catch((e) => console.error(e));
});

function ouvrir(n: Notification) {
  const nom = n.type === 'photo' ? 'evenement-photos' : 'evenement-detail';
  router.push({ name: nom, params: { id: n.evenementId } });
}
</script>

<style scoped src="@/theme/views/NotificationsPage.css"></style>
