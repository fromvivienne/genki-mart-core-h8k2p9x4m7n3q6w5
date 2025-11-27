/**
 * 認証Middleware
 * ページへのアクセス時に認証状態と権限をチェック
 */
export default defineNuxtRouteMiddleware(async (to, from) => {
  // クライアントサイドのみで動作
  if (process.server) return

  const { checkAuth, isAuthenticated } = useAuth()
  
  // 認証状態を確認
  await checkAuth()
  
  // 認証が必要なページで、未認証の場合
  if (!isAuthenticated.value) {
    return navigateTo('/price-labels/login')
  }
})

