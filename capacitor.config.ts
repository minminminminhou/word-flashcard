import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.doubao.wordmemory',
  appName: '单词速记',
  webDir: 'dist-phone',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#F4F7FB',
  },
  plugins: {
    // 词典查询用原生 HTTP 直连有道，避开 WebView CORS；网页版仍走本地代理。
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
