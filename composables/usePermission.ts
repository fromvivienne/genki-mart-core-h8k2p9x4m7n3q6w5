import { ref, computed } from 'vue'
import type { ScreenPermission, PermissionCheck, PermissionLevel } from '~/types/auth'

/**
 * 画面権限管理
 */
export const usePermission = () => {
  const permissions = ref<Record<string, ScreenPermission>>({})
  const loading = ref(false)
  const error = ref<string | null>(null)

  const { userProfile, isAuthenticated } = useAuth()

  // Firestoreから画面権限を取得
  const loadPermissions = async () => {
    loading.value = true
    error.value = null

    try {
      const { $firebase } = useNuxtApp()
      const { collection, getDocs } = await import('firebase/firestore')
      
      const collectionName = useFirestoreCollection('screenPermissions')
      const querySnapshot = await getDocs(collection($firebase.db, collectionName))
      
      const loadedPermissions: Record<string, ScreenPermission> = {}
      querySnapshot.forEach((doc) => {
        loadedPermissions[doc.id] = doc.data() as ScreenPermission
      })

      permissions.value = loadedPermissions
      console.log(`Loaded ${Object.keys(loadedPermissions).length} screen permissions`)
    } catch (e: any) {
      error.value = e.message
      console.error('Failed to load permissions:', e)
    } finally {
      loading.value = false
    }
  }

  // 特定の画面の権限を取得
  const getScreenPermission = (screenId: string): ScreenPermission | null => {
    return permissions.value[screenId] || null
  }

  // パスから画面IDを取得（簡易版）
  const getScreenIdFromPath = (path: string): string => {
    // パスを正規化してIDとして使用
    return path.replace(/^\//, '').replace(/\//g, '-') || 'home'
  }

  // 権限レベルから権限チェック結果を生成
  const createPermissionCheck = (
    level: PermissionLevel,
    isPublic: boolean,
    requiresAuth: boolean
  ): PermissionCheck => {
    return {
      canAccess: level !== 'none' || isPublic,
      canEdit: level === 'edit',
      canView: level === 'view' || level === 'edit',
      isPublic,
      requiresAuth,
      level
    }
  }

  // 画面へのアクセス権限をチェック
  const checkScreenAccess = (screenIdOrPath: string): PermissionCheck => {
    // 画面IDまたはパスから権限設定を取得
    let permission = getScreenPermission(screenIdOrPath)
    
    // パスの場合はIDに変換して再取得
    if (!permission && screenIdOrPath.startsWith('/')) {
      const screenId = getScreenIdFromPath(screenIdOrPath)
      permission = getScreenPermission(screenId)
    }

    // 権限設定が見つからない場合
    if (!permission) {
      // デフォルト: ログイン不要で参照のみ可能
      console.warn(`Permission not found for screen: ${screenIdOrPath}, using default (public, view-only)`)
      return createPermissionCheck('view', true, false)
    }

    // 一般公開の場合
    if (permission.isPublic) {
      // ログインしていない場合は参照のみ
      if (!isAuthenticated.value) {
        return createPermissionCheck('view', true, false)
      }
      
      // ログインしている場合は役割に応じた権限
      const role = userProfile.value?.role
      if (!role) {
        return createPermissionCheck('view', true, false)
      }
      
      const level = permission[role]
      return createPermissionCheck(level, true, false)
    }

    // ログイン必須の場合
    if (!isAuthenticated.value) {
      return createPermissionCheck('none', false, true)
    }

    const role = userProfile.value?.role
    if (!role) {
      return createPermissionCheck('none', false, true)
    }

    const level = permission[role]
    return createPermissionCheck(level, false, true)
  }

  // 画面にアクセス可能かチェック
  const canAccessScreen = (screenIdOrPath: string): boolean => {
    const check = checkScreenAccess(screenIdOrPath)
    return check.canAccess
  }

  // 画面を編集可能かチェック
  const canEditScreen = (screenIdOrPath: string): boolean => {
    const check = checkScreenAccess(screenIdOrPath)
    return check.canEdit
  }

  // 画面を参照可能かチェック
  const canViewScreen = (screenIdOrPath: string): boolean => {
    const check = checkScreenAccess(screenIdOrPath)
    return check.canView
  }

  // 権限設定を更新（SUまたはsysadminのみ）
  const updateScreenPermission = async (
    screenId: string,
    permission: Partial<ScreenPermission>
  ): Promise<boolean> => {
    const { isAdmin } = useAuth()
    
    if (!isAdmin.value) {
      error.value = '権限がありません'
      return false
    }

    try {
      const { $firebase } = useNuxtApp()
      const { doc, setDoc, serverTimestamp } = await import('firebase/firestore')
      
      const collectionName = useFirestoreCollection('screenPermissions')
      const docRef = doc($firebase.db, collectionName, screenId)
      
      await setDoc(docRef, {
        ...permission,
        screenId,
        updatedAt: new Date().toISOString(),
        updatedBy: userProfile.value?.uid
      }, { merge: true })

      // ローカルキャッシュを更新
      if (permissions.value[screenId]) {
        permissions.value[screenId] = {
          ...permissions.value[screenId],
          ...permission,
          screenId
        } as ScreenPermission
      }

      return true
    } catch (e: any) {
      error.value = e.message
      console.error('Failed to update permission:', e)
      return false
    }
  }

  return {
    permissions,
    loading,
    error,
    loadPermissions,
    getScreenPermission,
    checkScreenAccess,
    canAccessScreen,
    canEditScreen,
    canViewScreen,
    updateScreenPermission
  }
}

