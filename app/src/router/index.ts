import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import TabsPage from '@/views/TabsPage.vue';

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
    ],
  },
  {
    path: '/e/:id/photos',
    name: 'evenement-photos',
    component: () => import('@/views/evenements/EvenementPhotosPage.vue'),
    props: true,
  },
  {
    path: '/e/:id',
    name: 'evenement-public',
    component: () => import('@/views/evenements/EvenementPublicPage.vue'),
    props: true,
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

export default router;