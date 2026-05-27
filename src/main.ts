import Vue from 'vue';
import ElementUI from 'element-ui';
import locale from 'element-ui/lib/locale/lang/zh-CN';
import 'element-ui/lib/theme-chalk/index.css';
import App from './App.vue';
import router from './router';
import '@/styles/global.scss';

Vue.use(ElementUI, { locale, size: 'small' });
Vue.config.productionTip = false;

if (__USE_MOCK__) {
  require('./api/mock');
}

new Vue({
  router,
  render: (h) => h(App),
}).$mount('#app');
