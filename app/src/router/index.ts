import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import TabsPage from '@/views/TabsPage.vue';
import { utilisateurConnecte } from '@/services/auth';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: TabsPage,
    children: [
      {
        path: '',
        redirect: '/accueil',
      },
      {
        path: 'accueil',
        name: 'accueil',
        component: () => import('@/views/AccueilPage.vue'),
      },
      {
        path: 'notifications',
        name: 'notifications',
        component: () => import('@/views/NotificationsPage.vue'),
      },
      {
        path: 'evenements/nouveau',
        name: 'evenement-nouveau',
        component: () => import('@/views/evenements/EvenementNouveauPage.vue'),
      },
      {
        path: 'evenements/:id',
        name: 'evenement-detail',
        component: () => import('@/views/evenements/EvenementDetailPage.vue'),
        props: true,
      },
      {
        path: 'evenements/:id/modifier',
        name: 'evenement-modifier',
        component: () => import('@/views/evenements/EvenementModifierPage.vue'),
        props: true,
      },
      {
        path: 'evenements/:id/photos',
        name: 'evenement-photos',
        component: () => import('@/views/evenements/EvenementPhotosPage.vue'),
        props: true,
      },
    ],
  },
  // Liens publics (QR code, partage) : courts, ils mènent aux pages de l'événement
  {
    path: '/e/:id/photos',
    redirect: (to) => ({ name: 'evenement-photos', params: { id: to.params.id } }),
  },
  {
    path: '/e/:id',
    redirect: (to) => ({ name: 'evenement-detail', params: { id: to.params.id } }),
  },
  {
    path: '/connexion',
    name: 'connexion',
    component: () => import('@/views/ConnexionPage.vue'),
    meta: { public: true },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/accueil',
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Garde : toute page demande un compte, sauf /connexion.
// `redirect` garde la page demandée (ex. lien d'invitation) pour y revenir après la connexion.
router.beforeEach(async (to) => {
  const user = await utilisateurConnecte();
  if (!user && !to.meta.public) {
    return { name: 'connexion', query: { redirect: to.fullPath } };
  }
  if (user && to.name === 'connexion') return { name: 'accueil' };
  return true;
});

export default router;