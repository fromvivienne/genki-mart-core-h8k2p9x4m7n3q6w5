import { ref } from 'vue'

export const useAuth = () => {
  const user = ref<any>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // ログイン状態を確認
  const checkAuth = async () => {
    const { $firebase } = useNuxtApp()
    const { onAuthStateChanged } = await import('firebase/auth')

    return new Promise((resolve) => {
      onAuthStateChanged($firebase.auth, (firebaseUser) => {
        user.value = firebaseUser
        resolve(firebaseUser)
      })
    })
  }

  // メール/パスワードでログイン
  const signIn = async (email: string, password: string) => {
    loading.value = true
    error.value = null

    try {
      const { $firebase } = useNuxtApp()
      const { signInWithEmailAndPassword } = await import('firebase/auth')

      const userCredential = await signInWithEmailAndPassword(
        $firebase.auth,
        email,
        password
      )
      user.value = userCredential.user
      return true
    } catch (e: any) {
      console.error('Sign in error:', e)
      
      // エラーメッセージを日本語化
      if (e.code === 'auth/invalid-email') {
        error.value = 'メールアドレスの形式が正しくありません'
      } else if (e.code === 'auth/user-not-found') {
        error.value = 'ユーザーが見つかりません'
      } else if (e.code === 'auth/wrong-password') {
        error.value = 'パスワードが正しくありません'
      } else if (e.code === 'auth/too-many-requests') {
        error.value = 'ログイン試行回数が多すぎます。しばらく待ってから再度お試しください'
      } else {
        error.value = 'ログインに失敗しました'
      }
      return false
    } finally {
      loading.value = false
    }
  }

  // ログアウト
  const signOut = async () => {
    try {
      const { $firebase } = useNuxtApp()
      const { signOut: firebaseSignOut } = await import('firebase/auth')
      
      await firebaseSignOut($firebase.auth)
      user.value = null
      return true
    } catch (e: any) {
      console.error('Sign out error:', e)
      error.value = 'ログアウトに失敗しました'
      return false
    }
  }

  // 認証済みかどうか
  const isAuthenticated = computed(() => !!user.value)

  return {
    user,
    loading,
    error,
    isAuthenticated,
    checkAuth,
    signIn,
    signOut
  }
}

