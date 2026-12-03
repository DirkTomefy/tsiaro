<template>
  <ion-page>
    <ion-content :fullscreen="true" class="ion-padding">
      <div class="nb-container connexion">
        <header class="connexion__entete">
          <img class="connexion__logo" src="/logo.svg" alt="" />
          <h1 class="nb-title">Tsiaro</h1>
          <p class="nb-muted">Créez vos événements et partagez vos photos.</p>
        </header>

        <section class="nb-card connexion__carte">
          <h2 class="nb-subtitle connexion__titre">Connexion</h2>
          <p class="nb-muted connexion__aide">Pas encore de compte ? Il est créé automatiquement.</p>

          <form class="nb-form connexion__form" novalidate @submit.prevent="onValider">
            <div class="nb-field">
              <ion-input v-model="form.email" type="email" inputmode="email" autocomplete="email"
                label="Email" label-placement="stacked" placeholder="vous@exemple.com"
                :class="{ 'ion-invalid ion-touched': erreurs.email }" :error-text="erreurs.email" />
            </div>
            <div class="nb-field">
              <ion-input v-model="form.motDePasse" type="password"
                autocomplete="current-password"
                label="Mot de passe" label-placement="stacked" placeholder="6 caractères minimum"
                :class="{ 'ion-invalid ion-touched': erreurs.motDePasse }" :error-text="erreurs.motDePasse">
                <ion-input-password-toggle slot="end" />
              </ion-input>
            </div>
            <ion-button type="submit" expand="block">
              Continuer
              <ion-icon slot="end" :icon="arrowForwardOutline" />
            </ion-button>
            <ion-button fill="clear" size="small" class="connexion__oubli"
              @click="motDePasseOublie">
              Mot de passe oublié ?
            </ion-button>
          </form>
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import {
  IonPage, IonContent, IonInput, IonInputPasswordToggle,
  IonButton, IonIcon,
} from '@ionic/vue';
import { arrowForwardOutline } from 'ionicons/icons';
import { useConnexion } from '@/composables/useConnexion';

const route = useRoute();
const router = useRouter();
const { form, erreurs, valider, motDePasseOublie } = useConnexion();

async function onValider() {
  if (!(await valider())) return;
  // Revenir là où la personne allait (ex. lien d'invitation /e/:id), sinon l'accueil
  const redirect = route.query.redirect;
  router.replace(typeof redirect === 'string' && redirect.startsWith('/') ? redirect : '/accueil');
}
</script>

<style scoped src="@/theme/views/ConnexionPage.css"></style>
