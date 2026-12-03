// main.ts
import { createApp } from 'vue';
import { IonicVue } from '@ionic/vue';
import App from './App.vue';
import router from './router';
import { suivreUtilisateur } from './services/auth';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { arreterNotifications, demarrerNotifications } from './composables/useNotifications';
// import { restaurerPanier } from '@/composables/usePanier';
// import { restaurerFavoris } from '@/composables/useFavoris';

/* CSS indispensable au fonctionnement des composants Ionic */
import '@ionic/vue/css/core.css';
/* CSS de base (mise en forme minimale du texte et des titres) */
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';
/* Classes utilitaires : ion-padding, ion-text-center, ion-margin-top... */
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';
/* Pas de palette sombre : le style neo-brutalist est pensé sur fond blanc */

/* Polices embarquées (fonctionnent hors-ligne et dans l'APK) */
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/manrope';

/* Design tokens (couleurs, typo, espacements) puis styles réutilisables .nb-* */
import './theme/variables.css';
import './theme/neo.css';

// Interface caméra / sélection de fichier de @capacitor/camera sur le web (inutile dans l'APK)
defineCustomElements(window);

const app = createApp(App)
  .use(IonicVue)
  .use(router);

// Notifications du compte connecté : démarrées à la connexion, coupées à la déconnexion
suivreUtilisateur((user) => {
  if (user) demarrerNotifications(user.uid); // le créateur est prévenu même hors de la page de l'événement
  else arreterNotifications();
});

// La garde du router attend que Firebase ait relu la session : pas d'écran « connecté » qui clignote
router
  .isReady()
  .then(() => app.mount('#app'))
  .catch((err) => {
    console.error('Erreur au démarrage :', err);
  });
