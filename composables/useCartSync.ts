import { watch, onMounted } from 'vue'

let unsubscribe: (() => void) | null = null
let isLocalUpdate = false

export const useCartSync = (cart: any, setOnCartChange: (callback: () => void) => void) => {
  // クライアント側でのみ実行
  if (process.server) {
    return {
      syncCart: () => {},
      saveCartToFirestore: () => {}
    }
  }

  // Firestore同期関数（動的にインポート）
  const syncCart = async () => {
    try {
      const { useFirestore } = await import('./useFirestore')
      const { useAuth } = await import('./useAuth')
      const { doc, onSnapshot } = await import('firebase/firestore')

      const { db } = useFirestore()
      const { user } = useAuth()

      if (!user.value || !db) return

      const cartRef = doc(db, 'carts', user.value.uid)
      
      console.log('🔄 カート同期を開始します...')
      
      // Firestoreの変更を監視
      if (!unsubscribe) {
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
      }
    } catch (error) {
      console.error('❌ カート同期の初期化エラー:', error)
    }
  }

  // カートをFirestoreに保存
  const saveCartToFirestore = async () => {
    try {
      const { useFirestore } = await import('./useFirestore')
      const { useAuth } = await import('./useAuth')
      const { doc, setDoc } = await import('firebase/firestore')

      const { db } = useFirestore()
      const { user } = useAuth()

      if (!user.value || !db) {
        console.warn('⚠️ ユーザーまたはDBが未初期化のため保存をスキップ')
        return
      }

      isLocalUpdate = true
      const cartRef = doc(db, 'carts', user.value.uid)
      
      console.log('💾 Firestoreにカートを保存:', cart.value.length, '件')
      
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

  // カート変更時のコールバックを設定
  setOnCartChange(() => {
    console.log('🔔 カート変更を検知、Firestoreに保存します')
    saveCartToFirestore()
  })

  // ユーザーログイン状態を監視（クライアント側のみ）
  if (process.client) {
    import('./useAuth').then(({ useAuth }) => {
      const { user } = useAuth()
      
      watch(() => user.value, (newUser) => {
        console.log('👤 ユーザー状態変更:', newUser?.email || 'ログアウト')
        if (newUser) {
          syncCart()
        } else {
          // ログアウト時はリスナーを解除してカートをクリア
          if (unsubscribe) {
            unsubscribe()
            unsubscribe = null
          }
          cart.value = []
        }
      }, { immediate: true })
    })
  }

  return {
    syncCart,
    saveCartToFirestore
  }
}
