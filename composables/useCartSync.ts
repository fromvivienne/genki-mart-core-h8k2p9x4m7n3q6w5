import { watch } from 'vue'
import type { Ref } from 'vue'

// グローバルな同期状態管理
let syncInitialized = false
let unsubscribe: (() => void) | null = null
let isLocalUpdate = false

export const useCartSync = () => {
  // サーバーサイドでは何もしない
  if (process.server) {
    return {
      initSync: () => {},
      cleanupSync: () => {}
    }
  }

  // Firestoreにカートを保存する関数
  const saveCartToFirestore = async (cart: Ref<any[]>) => {
    try {
      const { $firebase } = useNuxtApp()
      const { user } = useAuth()
      const { doc, setDoc } = await import('firebase/firestore')

      if (!user.value || !$firebase.db) {
        console.warn('⚠️ ユーザーまたはDBが未初期化のため保存をスキップ')
        return
      }

      // 環境に応じたコレクション名を取得
      const collectionName = useFirestoreCollection('carts')
      
      isLocalUpdate = true
      const cartRef = doc($firebase.db, collectionName, user.value.uid)
      
      console.log('💾 Firestoreにカートを保存:', cart.value.length, '件', collectionName, user.value.uid)
      
      await setDoc(cartRef, {
        items: cart.value,
        updatedAt: new Date().toISOString()
      })
      
      console.log('✅ Firestoreへの保存完了')
    } catch (error) {
      console.error('❌ カートの保存に失敗:', error)
      isLocalUpdate = false
    }
  }

  // Firestoreからカートを同期する関数
  const syncCart = async (cart: Ref<any[]>) => {
    try {
      const { $firebase } = useNuxtApp()
      const { user } = useAuth()
      const { doc, onSnapshot } = await import('firebase/firestore')

      if (!user.value || !$firebase.db) {
        console.warn('⚠️ ユーザーまたはDBが未初期化のため同期をスキップ')
        return
      }

      // 環境に応じたコレクション名を取得
      const collectionName = useFirestoreCollection('carts')
      const cartRef = doc($firebase.db, collectionName, user.value.uid)
      
      console.log('🔄 カート同期を開始します...', collectionName, user.value.uid)
      
      // 既存のリスナーがあれば解除
      if (unsubscribe) {
        console.log('🔄 既存のリスナーを解除します')
        unsubscribe()
        unsubscribe = null
      }
      
      // Firestoreの変更を監視
      unsubscribe = onSnapshot(cartRef, (snapshot) => {
        console.log('📥 Firestoreからデータを受信:', snapshot.exists())
        if (snapshot.exists() && !isLocalUpdate) {
          const data = snapshot.data()
          if (data?.items) {
            console.log('✅ カートを更新:', data.items.length, '件')
            cart.value = data.items
          }
        }
        isLocalUpdate = false
      }, (error) => {
        console.error('❌ カート同期エラー:', error)
      })
    } catch (error) {
      console.error('❌ カート同期の初期化エラー:', error)
    }
  }

  // 同期を初期化
  const initSync = (cart: Ref<any[]>, setOnCartChange: (callback: () => void) => void) => {
    if (syncInitialized) {
      console.log('⚠️ カート同期は既に初期化されています')
      return
    }

    console.log('🎯 カート同期の初期化を開始します')
    syncInitialized = true

    // カート変更時のコールバックを設定
    setOnCartChange(() => {
      console.log('🔔 カート変更を検知、Firestoreに保存します')
      saveCartToFirestore(cart)
    })

    // ユーザーログイン状態を監視
    const { user } = useAuth()
    
    watch(() => user.value, (newUser) => {
      console.log('👤 ユーザー状態変更:', newUser?.email || 'ログアウト')
      if (newUser) {
        syncCart(cart)
      } else {
        // ログアウト時はリスナーを解除してカートをクリア
        if (unsubscribe) {
          console.log('🔄 ログアウト時にリスナーを解除します')
          unsubscribe()
          unsubscribe = null
        }
        cart.value = []
      }
    }, { immediate: true })
  }

  // クリーンアップ
  const cleanupSync = () => {
    if (unsubscribe) {
      console.log('🧹 カート同期をクリーンアップします')
      unsubscribe()
      unsubscribe = null
    }
    syncInitialized = false
  }

  return {
    initSync,
    cleanupSync
  }
}
