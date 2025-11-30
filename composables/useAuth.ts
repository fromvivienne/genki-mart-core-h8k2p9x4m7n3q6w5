import { ref, computed } from 'vue'
import type { User, UserRole } from '~/types/auth'

// グローバルな状態（アプリ全体で共有）
const user = ref<any>(null)  // Firebase Auth User
const userProfile = ref<User | null>(null)  // Firestoreのユーザー情報
const loading = ref(false)
const error = ref<string | null>(null)

export const useAuth = () => {

  // Firestoreからユーザー情報を取得
  const loadUserProfile = async (uid: string) => {
    try {
      const { $firebase } = useNuxtApp()
      const { doc, getDoc } = await import('firebase/firestore')
      
      const collectionName = useFirestoreCollection('users')
      console.log('🔍 [DEBUG] Loading user from collection:', collectionName, 'UID:', uid)
      const userDoc = await getDoc(doc($firebase.db, collectionName, uid))
      
      if (userDoc.exists()) {
        userProfile.value = userDoc.data() as User
      } else {
        // ユーザー情報が存在しない場合（初回ログイン時など）
        userProfile.value = null
        console.warn('User profile not found in Firestore:', uid)
      }
    } catch (e) {
      console.error('Failed to load user profile:', e)
      userProfile.value = null
    }
  }

  // ログイン状態を確認
  const checkAuth = async () => {
    const { $firebase } = useNuxtApp()
    const { onAuthStateChanged } = await import('firebase/auth')

    return new Promise((resolve) => {
      onAuthStateChanged($firebase.auth, async (firebaseUser) => {
        user.value = firebaseUser
        
        // ユーザー情報を取得
        if (firebaseUser) {
          await loadUserProfile(firebaseUser.uid)
        } else {
          userProfile.value = null
        }
        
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
      
      // ユーザー情報を取得
      await loadUserProfile(userCredential.user.uid)
      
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
      userProfile.value = null
      return true
    } catch (e: any) {
      console.error('Sign out error:', e)
      error.value = 'ログアウトに失敗しました'
      return false
    }
  }

  // 認証済みかどうか
  const isAuthenticated = computed(() => !!user.value)

  // ユーザーの役割を取得
  const userRole = computed<UserRole | null>(() => userProfile.value?.role || null)

  // 役割チェック関数
  const hasRole = (role: UserRole): boolean => {
    return userProfile.value?.role === role
  }

  const hasAnyRole = (roles: UserRole[]): boolean => {
    return roles.some(role => hasRole(role))
  }

  // システム管理者かどうか
  const isSysAdmin = computed(() => hasRole('sysadmin'))

  // スーパーユーザかどうか
  const isSuperUser = computed(() => hasRole('su'))

  // 店長かどうか
  const isManager = computed(() => hasRole('manager'))

  // スタッフかどうか
  const isStaff = computed(() => hasRole('staff'))

  // 管理者権限を持つか（sysadmin または su）
  const isAdmin = computed(() => hasAnyRole(['sysadmin', 'su']))

  return {
    user,
    userProfile,
    loading,
    error,
    isAuthenticated,
    userRole,
    isSysAdmin,
    isSuperUser,
    isManager,
    isStaff,
    isAdmin,
    hasRole,
    hasAnyRole,
    checkAuth,
    signIn,
    signOut,
    loadUserProfile
  }
}

