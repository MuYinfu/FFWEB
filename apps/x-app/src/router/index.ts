// 路由
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory('/x-app/'),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login/index.vue'),
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('../views/register/index.vue'),
    },
    {
      path: '/reset-password',
      name: 'ResetPassword',
      component: () => import('../views/reset-password/index.vue'),
    },
  ],
});

export default router;
