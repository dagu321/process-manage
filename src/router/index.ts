import Vue from 'vue';
import VueRouter, { RouteConfig } from 'vue-router';

Vue.use(VueRouter);

const routes: RouteConfig[] = [
  {
    path: '/',
    redirect: '/activity',
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: 'activity',
        name: 'ActivityManagement',
        component: () => import('@/views/activity/ActivityManagement.vue'),
        meta: { title: '活动管理库' },
      },
      {
        path: 'activity/create',
        name: 'ActivityCreate',
        component: () => import('@/views/activity/ActivityForm.vue'),
        meta: { title: '新增活动' },
      },
      {
        path: 'activity/edit/:id',
        name: 'ActivityEdit',
        component: () => import('@/views/activity/ActivityForm.vue'),
        meta: { title: '编辑活动' },
      },
      {
        path: 'activity/workbench-view/:id',
        name: 'WorkbenchActivityView',
        component: () => import('@/views/activity/ActivityForm.vue'),
        meta: { title: '工作台查看' },
      },
      {
        path: 'task',
        name: 'TaskManagement',
        component: () => import('@/views/task/TaskManagement.vue'),
        meta: { title: '任务管理' },
      },
      {
        path: 'workbench',
        name: 'Workbench',
        component: () => import('@/views/workbench/WorkbenchPage.vue'),
        meta: { title: '工作台' },
      },
      {
        path: 'basic-config',
        name: 'BasicConfig',
        component: () => import('@/views/PlaceholderPage.vue'),
        meta: { title: '基础配置' },
      },
    ],
  },
];

const router = new VueRouter({
  mode: 'hash',
  routes,
});

export default router;
