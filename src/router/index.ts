import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: () => import('@/components/adminLayout.vue'),
      meta: {
        layout: 'admin',
      },
      children: [
        {
          path: '',
          name: 'Dashboard',
          component: () => import('@views/DashboardView.vue'),
          meta: { title: '数据概览' },
        },
        {
          path: 'users',
          name: 'PanelUsers',
          component: () => import('@views/PanelUsersView.vue'),
          meta: { title: '用户管理' },
        },
        {
          path: 'articles',
          name: 'PanelArticles',
          component: () => import('@views/PanelArticlesView.vue'),
          meta: { title: '内容管理' },
        },
        {
          path: 'categories',
          name: 'PanelCategories',
          component: () => import('@views/PanelCategoriesView.vue'),
          meta: { title: '分类管理' },
        },
        {
          path: 'settings',
          name: 'PanelSettings',
          component: () => import('@views/PanelSettingsView.vue'),
          meta: { title: '系统设置' },
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@views/toSSO.vue'),
      meta: { title: '登录' },
    },
    {
      path: '/logout',
      name: 'logout',
      component: () => import('@views/logout.vue'),
      meta: { title: '退出' },
    },
    {
      path: '/callback',
      name: 'callback',
      component: () => import('@views/account/callback.vue'),
      meta: { title: '登录回调' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@views/NotFound.vue'),
      meta: { title: '页面不存在' },
    },
  ],
})

router.afterEach((to) => {
  const title = to.meta.title
  if (typeof title === 'string') {
    document.title = `FurryChatWorld - ${title}`
  }
})

export default router