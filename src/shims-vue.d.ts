declare module '*.vue' {
  import Vue from 'vue';
  export default Vue;
}

declare const __USE_MOCK__: boolean;
declare const __API_BASE_URL__: string;
declare const __APP_ENV__: 'local' | 'test' | 'production';
