<template>
  <div class="home-container">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-content">
        <h1 class="header-title">
          <span class="mdi mdi-store"></span> Genki Mart
        </h1>
      </div>
    </div>

    <!-- メインコンテンツ -->
    <div class="main-content">
      <div class="welcome-section">
        <img src="/images/genki_aka.jpg" alt="Genki Mart" class="welcome-logo" />
        <h2 class="welcome-title">ようこそ！</h2>
        <p class="welcome-text">管理したい機能を選択してください</p>
      </div>

      <!-- メニューカード -->
      <div class="menu-grid">
        <!-- キーワード管理 -->
        <NuxtLink to="/keywords" class="menu-card">
          <div class="menu-icon">
            <span class="mdi mdi-tag-text"></span>
          </div>
          <h3 class="menu-title">キーワード管理</h3>
          <p class="menu-description">キーワードの登録・管理</p>
        </NuxtLink>

        <!-- 音楽管理 -->
        <NuxtLink to="/music" class="menu-card">
          <div class="menu-icon">
            <span class="mdi mdi-music-note"></span>
          </div>
          <h3 class="menu-title">音楽管理</h3>
          <p class="menu-description">プレイリスト・楽曲の管理と再生</p>
        </NuxtLink>

        <!-- 値札作成 -->
        <NuxtLink to="/price-labels" class="menu-card">
          <div class="menu-icon">
            <span class="mdi mdi-tag-multiple"></span>
          </div>
          <h3 class="menu-title">値札作成</h3>
          <p class="menu-description">値札の作成・印刷</p>
        </NuxtLink>

        <!-- バーコードテスト -->
        <NuxtLink to="/price-labels/barcode-test" class="menu-card test-card">
          <div class="menu-icon">
            <span class="mdi mdi-barcode-scan"></span>
          </div>
          <h3 class="menu-title">バーコードテスト</h3>
          <p class="menu-description">スキャナーのテスト用バーコード</p>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
// ホーム画面
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background-color: #f9fafb;
}

/* ヘッダー */
.header {
  background-color: white;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem 1rem;
  text-align: center;
}

.header-title {
  font-size: 2rem;
  font-weight: bold;
  color: #1f2937;
}

/* メインコンテンツ */
.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 3rem 1rem;
}

.welcome-section {
  text-align: center;
  margin-bottom: 3rem;
}

.welcome-logo {
  width: 120px;
  height: auto;
  object-fit: contain;
  margin-bottom: 1rem;
  border-radius: 4%;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .welcome-logo {
    width: 100px;
    margin-bottom: 0.75rem;
  }
}

@media (max-width: 480px) {
  .welcome-logo {
    width: 80px;
    margin-bottom: 0.5rem;
  }
}

.welcome-title {
  font-size: 2rem;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.welcome-text {
  font-size: 1.125rem;
  color: #6b7280;
}

/* メニューグリッド */
.menu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.menu-card {
  background-color: white;
  border-radius: 1rem;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
  cursor: pointer;
  text-decoration: none;
  color: inherit;
}

.menu-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 25px 0 rgba(0, 0, 0, 0.1);
}

.test-card {
  border: 2px dashed #f59e0b;
  background-color: #fffbeb;
}

.test-card .menu-icon {
  color: #f59e0b;
}

.menu-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  color: #3b82f6;
}

.menu-icon .mdi {
  font-size: 4rem;
}

.menu-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.menu-description {
  color: #6b7280;
  font-size: 0.975rem;
}
</style>

