import Vue from 'vue';
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
import App from './App.vue';
import router from './router';
import '@/styles/global.scss';

Vue.use(ElementUI, { size: 'small' });
Vue.config.productionTip = false;

const isMockEnabled = process.env.VITE_USE_MOCK !== 'false';
if (isMockEnabled) {
  require('./api/mock');
}

new Vue({
  router,
  render: (h) => h(App),
}).$mount('#app');
