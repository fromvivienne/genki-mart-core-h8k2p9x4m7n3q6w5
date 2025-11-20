<template>
  <div class="music-index-page">
    <!-- ヘッダー -->
    <div class="page-header">
      <h1 class="page-title">
        <span class="mdi mdi-music-note"></span> 音楽管理
      </h1>
    </div>

    <!-- メインコンテンツ -->
    <div class="content">
      <div class="welcome-section">
        <h2 class="welcome-title">音楽管理システム</h2>
        <p class="welcome-text">利用したい機能を選択してください</p>
      </div>

      <!-- メニューカード -->
      <div class="menu-grid">
        <!-- 統合管理 -->
        <NuxtLink to="/music/manage" class="menu-card">
          <div class="menu-icon">
            <span class="mdi mdi-cog"></span>
          </div>
          <h3 class="menu-title">統合管理</h3>
          <p class="menu-description">
            セット・プレイリスト・楽曲の<br>
            登録・編集・管理
          </p>
        </NuxtLink>

        <!-- プレイヤー -->
        <NuxtLink to="/music/player" class="menu-card">
          <div class="menu-icon">
            <span class="mdi mdi-play-circle"></span>
          </div>
          <h3 class="menu-title">プレイヤー</h3>
          <p class="menu-description">
            音楽の再生と<br>
            プレイリスト切り替え
          </p>
        </NuxtLink>
      </div>

      <!-- ホームに戻る -->
      <div class="back-link">
        <NuxtLink to="/" class="btn-back">
          <span class="mdi mdi-arrow-left"></span> ホームに戻る
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
// 音楽管理メニュー画面
</script>

<style scoped>
.music-index-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: #f9fafb;
}

.page-header {
  flex-shrink: 0;
  background-color: white;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.page-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
  margin: 0;
}

.content {
  flex: 1;
  overflow-y: auto;
  padding: 3rem 1rem;
  max-width: 800px;
  margin: 0 auto;
  width: 100%;
}

.welcome-section {
  text-align: center;
  margin-bottom: 3rem;
}

.welcome-title {
  font-size: 1.75rem;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.welcome-text {
  font-size: 1rem;
  color: #6b7280;
}

/* メニューグリッド */
.menu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.menu-card {
  background-color: white;
  border-radius: 1rem;
  padding: 2.5rem 2rem;
  text-align: center;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
  cursor: pointer;
  text-decoration: none;
  color: inherit;
  border: 2px solid transparent;
}

.menu-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 25px 0 rgba(0, 0, 0, 0.15);
  border-color: #3b82f6;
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
  font-size: 1.375rem;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 0.75rem;
}

.menu-description {
  color: #6b7280;
  font-size: 0.9rem;
  line-height: 1.6;
}

/* 戻るボタン */
.back-link {
  text-align: center;
}

.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background-color: white;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  text-decoration: none;
  color: #6b7280;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-back:hover {
  background-color: #f9fafb;
  border-color: #9ca3af;
  color: #374151;
}

.btn-back .mdi {
  font-size: 1.25rem;
}
</style>

