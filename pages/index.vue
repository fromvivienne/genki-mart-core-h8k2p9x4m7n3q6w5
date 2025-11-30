<template>
  <div class="home-container">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-content">
        <h1 class="header-title">
          Genki
        </h1>
        <img src="/images/genki_aka.jpg" alt="Genki Mart" class="header-logo" />
        <h1 class="header-title">
          Mart
        </h1>
      </div>
    </div>

    <!-- メインコンテンツ -->
    <div class="main-content">
      <div class="content-columns">
        <!-- 左カラム: サービス -->
        <div class="column">
          <h2 class="section-title">サービス</h2>
          <div class="menu-list">
            <!-- 音楽管理 -->
            <NuxtLink to="/music" class="menu-card">
              <div class="menu-icon">
                <span class="mdi mdi-music-note"></span>
              </div>
              <div class="menu-content">
                <h3 class="menu-title">音楽管理</h3>
                <p class="menu-description">プレイリスト・楽曲の管理と再生</p>
              </div>
            </NuxtLink>

            <!-- 値札作成 -->
            <NuxtLink to="/price-labels" class="menu-card">
              <div class="menu-icon">
                <span class="mdi mdi-tag-multiple"></span>
              </div>
              <div class="menu-content">
                <h3 class="menu-title">値札作成</h3>
                <p class="menu-description">値札の作成・印刷</p>
              </div>
            </NuxtLink>

            <!-- バーコードテスト -->
            <NuxtLink to="/price-labels/barcode-test" class="menu-card test-card">
              <div class="menu-icon">
                <span class="mdi mdi-barcode-scan"></span>
              </div>
              <div class="menu-content">
                <h3 class="menu-title">バーコードテスト</h3>
                <p class="menu-description">スキャナーのテスト用バーコード</p>
              </div>
            </NuxtLink>
          </div>

          <!-- 説明資料セクション -->
          <h2 class="section-title docs-title">
            <span class="mdi mdi-file-document-outline"></span>
            説明資料
          </h2>
          <div class="menu-list">
            <!-- 値札作成の基本 -->
            <NuxtLink to="/docs/price-label-basic" class="menu-card docs-card">
              <div class="menu-icon">
                <span class="mdi mdi-book-open-page-variant"></span>
              </div>
              <div class="menu-content">
                <h3 class="menu-title">値札作成の基本</h3>
                <p class="menu-description">値札作成システムの基本的な使い方</p>
              </div>
            </NuxtLink>

            <!-- 値札配信通知システム -->
            <NuxtLink to="/docs/price-label-notification" class="menu-card docs-card">
              <div class="menu-icon">
                <span class="mdi mdi-bell-badge"></span>
              </div>
              <div class="menu-content">
                <h3 class="menu-title">値札配信通知システム</h3>
                <p class="menu-description">店舗への値札配信と通知の仕組み</p>
              </div>
            </NuxtLink>

            <!-- スマホスキャナーの使い方 -->
            <NuxtLink to="/docs/mobile-scanner-guide" class="menu-card docs-card">
              <div class="menu-icon">
                <span class="mdi mdi-cellphone-link"></span>
              </div>
              <div class="menu-content">
                <h3 class="menu-title">スマホスキャナーの使い方</h3>
                <p class="menu-description">スマホとPCの連動スキャン機能</p>
              </div>
            </NuxtLink>
          </div>
        </div>

        <!-- 右カラム: システム管理 -->
        <div v-if="isAdmin" class="column">
          <h2 class="section-title admin-title">
            <span class="mdi mdi-shield-crown"></span>
            システム管理（DEMO）
          </h2>
          <div class="menu-list">
            <!-- ユーザー管理 -->
            <NuxtLink to="/admin/users" class="menu-card admin-card">
              <div class="menu-icon">
                <span class="mdi mdi-account-group"></span>
              </div>
              <div class="menu-content">
                <h3 class="menu-title">ユーザー管理</h3>
                <p class="menu-description">ユーザーの追加・編集・削除</p>
              </div>
            </NuxtLink>

            <!-- 画面権限設定 -->
            <NuxtLink to="/admin/permissions" class="menu-card admin-card">
              <div class="menu-icon">
                <span class="mdi mdi-shield-lock"></span>
              </div>
              <div class="menu-content">
                <h3 class="menu-title">画面権限設定</h3>
                <p class="menu-description">画面ごとの役割別権限設定</p>
              </div>
            </NuxtLink>

            <!-- 店舗マスター -->
            <NuxtLink to="/admin/stores" class="menu-card admin-card">
              <div class="menu-icon">
                <span class="mdi mdi-store"></span>
              </div>
              <div class="menu-content">
                <h3 class="menu-title">店舗マスター</h3>
                <p class="menu-description">店舗情報の管理</p>
              </div>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// ホーム画面
const { userProfile, isAdmin, checkAuth } = useAuth()

// 認証状態を確認
onMounted(async () => {
  await checkAuth()
  console.log('🔍 [DEBUG Home] After checkAuth - userProfile:', userProfile.value)
  console.log('🔍 [DEBUG Home] After checkAuth - isAdmin:', isAdmin.value)
})

// デバッグログ
watch([userProfile, isAdmin], () => {
  console.log('🔍 [DEBUG Home] userProfile:', userProfile.value)
  console.log('🔍 [DEBUG Home] isAdmin:', isAdmin.value)
})
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f9fafb;
}

/* ヘッダー */
.header {
  background-color: white;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.header-logo {
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-title {
  font-size: 1.75rem;
  font-weight: bold;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* メインコンテンツ */
.main-content {
  flex: 1;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
  padding: 2rem;
}

.content-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  align-items: start;
}

.column {
  display: flex;
  flex-direction: column;
}

.section-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #e5e7eb;
}

.admin-title {
  color: #7c3aed;
  border-bottom-color: #7c3aed;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.docs-title {
  color: #059669;
  border-bottom-color: #059669;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 3rem;
}

.menu-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.menu-card {
  background-color: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
  cursor: pointer;
  text-decoration: none;
  color: inherit;
}

.menu-card:hover {
  transform: translateX(4px);
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.15);
}

.test-card {
  border: 2px dashed #f59e0b;
  background-color: #fffbeb;
}

.test-card .menu-icon {
  color: #f59e0b;
}

.menu-icon {
  flex-shrink: 0;
  font-size: 3rem;
  color: #3b82f6;
}

.menu-icon .mdi {
  font-size: 3rem;
}

.menu-content {
  flex: 1;
  text-align: left;
}

.menu-title {
  font-size: 1.25rem;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.menu-description {
  color: #6b7280;
  font-size: 0.875rem;
}

.admin-card {
  border: 2px solid #7c3aed;
  background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%);
}

.admin-card .menu-icon {
  color: #7c3aed;
}

.admin-card:hover {
  border-color: #6d28d9;
  background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%);
}

.docs-card {
  border: 2px solid #059669;
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
}

.docs-card .menu-icon {
  color: #059669;
}

.docs-card:hover {
  border-color: #047857;
  background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
}

/* レスポンシブ */
@media (max-width: 1024px) {
  .content-columns {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}
</style>

