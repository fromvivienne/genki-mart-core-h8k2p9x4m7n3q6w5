/**
 * 権限チェックMiddleware
 * 画面ごとの権限をチェックし、アクセス可能か判定
 */
export default defineNuxtRouteMiddleware(async (to, from) => {
  // クライアントサイドのみで動作
  if (process.server) return

  const { checkAuth, isAuthenticated } = useAuth()
  const { loadPermissions, checkScreenAccess } = usePermission()
  
  // 認証状態を確認
  await checkAuth()
  
  // 権限情報を読み込み（初回のみ）
  await loadPermissions()
  
  // 現在のパスの権限をチェック
  const path = to.path
  const permissionCheck = checkScreenAccess(path)
  
  // アクセス不可の場合
  if (!permissionCheck.canAccess) {
    // 認証が必要な場合はログイン画面へ
    if (permissionCheck.requiresAuth && !isAuthenticated.value) {
      return navigateTo('/price-labels/login')
    }
    
    // 権限不足の場合はトップページへ
    if (isAuthenticated.value) {
      // TODO: 権限不足のエラーページを作成
      console.warn('Access denied:', path, permissionCheck)
      return navigateTo('/')
    }
  }
  
  // 権限情報をrouteのmetaに保存（ページで使用可能）
  to.meta.permission = permissionCheck
})

