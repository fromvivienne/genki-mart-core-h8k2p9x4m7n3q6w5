// https://nuxt.com/docs/api/configuration/nuxt-config
import { loadEnv } from 'vite'

// 環境変数を明示的に読み込む
const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd(), '')

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  
  // モジュール
  modules: [
    '@vite-pwa/nuxt'
  ],
  
  // CSSファイルの読み込み
  css: [
    '@mdi/font/css/materialdesignicons.css'
  ],
  
  // デバッグ用: 環境変数の確認
  hooks: {
    'build:before': () => {
      console.log('Nuxt設定 - 環境変数確認:', {
        FIREBASE_API_KEY: process.env.FIREBASE_API_KEY ? '設定済み' : '未設定',
        FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN ? '設定済み' : '未設定',
        FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID ? '設定済み' : '未設定'
      })
    }
  },
  
  // アプリの設定
  app: {
    baseURL: '/',
    buildAssetsDir: '/_nuxt/',
    cdnURL: '',
    head: {
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon/favicon-16x16.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/favicon/apple-touch-icon.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' }
      ],
      meta: [
        { name: 'theme-color', content: '#3b82f6' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' }
      ]
    }
  },
  
  // 静的サイト生成の設定
  ssr: false,
  
  // 静的サイト生成用の設定
  nitro: {
    preset: 'static'
  },
  
  // Vite設定（ngrok対応）
  vite: {
    server: {
      // ngrokなどの外部ホストを許可
      allowedHosts: [
        'localhost',
        '.ngrok-free.app',
        '.ngrok-free.dev',
        '.ngrok.io'
      ]
    }
  },
  
  // ランタイム設定
  runtimeConfig: {
    // クライアントでも公開する変数
    public: {
      firebaseApiKey: env.FIREBASE_API_KEY || process.env.FIREBASE_API_KEY,
      firebaseAuthDomain: env.FIREBASE_AUTH_DOMAIN || process.env.FIREBASE_AUTH_DOMAIN,
      firebaseProjectId: env.FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID,
      firebaseStorageBucket: env.FIREBASE_STORAGE_BUCKET || process.env.FIREBASE_STORAGE_BUCKET,
      firebaseMessagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID || process.env.FIREBASE_MESSAGING_SENDER_ID,
      firebaseAppId: env.FIREBASE_APP_ID || process.env.FIREBASE_APP_ID,
      // Firestoreコレクション名のサフィックス（STG環境用）
      firestoreSuffix: env.NUXT_PUBLIC_FIRESTORE_SUFFIX || process.env.NUXT_PUBLIC_FIRESTORE_SUFFIX || '',
      // デプロイ日時（ビルド時に自動設定）
      deployDate: process.env.DEPLOY_DATE || new Date().toLocaleString('ja-JP', { 
        timeZone: 'Asia/Tokyo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  },
  
  // PWA設定
  pwa: {
    registerType: 'autoUpdate',
    injectRegister: 'auto',
    includeAssets: ['favicon.ico', 'favicon/*.png'],
    manifest: {
      name: 'genkimart',
      short_name: 'genkimart',
      description: 'Genki Martの音楽プレイヤー',
      theme_color: '#3b82f6',
      background_color: '#ffffff',
      display: 'standalone',
      orientation: 'portrait',
      start_url: '/music/player',
      scope: '/',
      lang: 'ja',
      icons: [
        {
          src: '/favicon/android-chrome-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any'
        },
        {
          src: '/favicon/android-chrome-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any'
        },
        {
          src: '/favicon/android-chrome-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable'
        }
      ]
    },
    workbox: {
      navigateFallback: '/music/player',
      navigateFallbackAllowlist: [/^\/music/],
      globPatterns: ['**/*.{js,css,html,png,jpg,jpeg,svg,ico,webmanifest}'],
      runtimeCaching: [
        {
          urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
          handler: 'CacheFirst',
          options: {
            cacheName: 'google-fonts-cache',
            expiration: {
              maxEntries: 10,
              maxAgeSeconds: 60 * 60 * 24 * 365 // 1年
            },
            cacheableResponse: {
              statuses: [0, 200]
            }
          }
        },
        {
          urlPattern: /^https:\/\/firebasestorage\.googleapis\.com\/.*/i,
          handler: 'NetworkFirst',
          options: {
            cacheName: 'firebase-storage-cache',
            expiration: {
              maxEntries: 50,
              maxAgeSeconds: 60 * 60 * 24 * 7 // 1週間
            },
            cacheableResponse: {
              statuses: [0, 200]
            }
          }
        }
      ]
    },
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 3600
    },
    devOptions: {
      enabled: false,
      type: 'module'
    }
  }
})
