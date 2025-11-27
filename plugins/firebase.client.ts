import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  
  // 環境変数の確認
  if (!config.public.firebaseApiKey || 
      !config.public.firebaseAuthDomain || 
      !config.public.firebaseProjectId) {
    console.warn('Firebase設定が不完全です。環境変数を確認してください。')
    return {
      provide: {
        firebase: {
          app: null,
          auth: null,
          db: null,
          storage: null
        }
      }
    }
  }
  
  const firebaseConfig = {
    apiKey: config.public.firebaseApiKey,
    authDomain: config.public.firebaseAuthDomain,
    projectId: config.public.firebaseProjectId,
    storageBucket: config.public.firebaseStorageBucket,
    messagingSenderId: config.public.firebaseMessagingSenderId,
    appId: config.public.firebaseAppId
  }
  
  try {
    const app = initializeApp(firebaseConfig)
    const auth = getAuth(app)
    const db = getFirestore(app)
    const storage = getStorage(app)
    
    console.log('🔥 Firebaseが正常に初期化されました')
    
    return {
      provide: {
        firebase: {
          app,
          auth,
          db,
          storage
        }
      }
    }
  } catch (error) {
    console.error('❌ Firebase初期化エラー:', error)
    return {
      provide: {
        firebase: {
          app: null,
          auth: null,
          db: null,
          storage: null
        }
      }
    }
  }
})

