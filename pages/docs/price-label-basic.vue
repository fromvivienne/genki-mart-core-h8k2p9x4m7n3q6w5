<template>
  <div class="docs-container">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-content">
        <button @click="$router.push('/')" class="back-button">
          <span class="mdi mdi-arrow-left"></span>
          ホームに戻る
        </button>
        <h1>📝 値札作成の基本</h1>
      </div>
    </div>

    <div class="content">
      <!-- 概要 -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-information-outline section-icon"></span>
          <h2>概要</h2>
        </div>
        <div class="card">
          <p class="large-text">
            値札作成システムは、商品の値札を簡単に作成・印刷できる機能です。<br>
            <strong>USBバーコードスキャナー</strong>や<strong>スマホ</strong>を使って商品を選び、そのまま印刷できます。
          </p>
        </div>
      </section>

      <!-- 画面の構成 -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-monitor section-icon"></span>
          <h2>画面の構成</h2>
        </div>
        <div class="card">
          <p class="description">
            値札作成画面は<strong>左右2つのエリア</strong>に分かれています
          </p>
          
          <div class="screen-layout">
            <div class="layout-item left">
              <div class="layout-header">
                <span class="mdi mdi-table"></span>
                <h3>左側：商品一覧エリア</h3>
              </div>
              <ul>
                <li>バーコード検索バー</li>
                <li>商品名検索</li>
                <li>カテゴリーフィルター</li>
                <li>商品テーブル（すべての商品が表示される）</li>
              </ul>
            </div>
            <div class="layout-item right">
              <div class="layout-header">
                <span class="mdi mdi-cart"></span>
                <h3>右側：印刷カート</h3>
              </div>
              <ul>
                <li>選択した商品が表示される</li>
                <li>商品の編集ボタン</li>
                <li>商品の削除ボタン</li>
                <li>店舗配信ボタン</li>
                <li>印刷プレビューボタン</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- 基本的な使い方 -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-format-list-numbered section-icon success"></span>
          <h2>基本的な使い方</h2>
        </div>

        <!-- ステップ1: バーコードスキャン -->
        <div class="card step-card">
          <div class="step-header">
            <div class="step-number">1</div>
            <h3>商品を選ぶ</h3>
          </div>
          <div class="step-content">
            <p class="step-description">
              商品を選ぶ方法は<strong>3つ</strong>あります。好きな方法を使ってください。
            </p>

            <div class="method-list">
              <!-- 方法1: バーコードスキャン -->
              <div class="method-card">
                <div class="method-header">
                  <span class="mdi mdi-barcode-scan method-icon"></span>
                  <h4>方法1：USBバーコードスキャナー</h4>
                  <span class="recommended-badge">おすすめ</span>
                </div>
                <p class="method-description">
                  USBバーコードスキャナーで商品のバーコードを読み取ります。<br>
                  <strong>最も速く</strong>、<strong>正確</strong>に商品を選べます。
                </p>
                <div class="method-steps">
                  <div class="method-step">
                    <span class="step-badge">1</span>
                    <span>バーコード検索欄をクリック（通常は自動でフォーカスされています）</span>
                  </div>
                  <div class="method-step">
                    <span class="step-badge">2</span>
                    <span>USBスキャナーで商品のバーコードを読み取る</span>
                  </div>
                  <div class="method-step">
                    <span class="step-badge">3</span>
                    <span>自動的にカートに追加される</span>
                  </div>
                </div>
                <div class="method-note">
                  <span class="mdi mdi-lightbulb-on"></span>
                  <strong>ポイント：</strong>スキャン後、自動的に次のスキャンの準備ができます
                </div>
              </div>

              <!-- 方法2: スマホスキャン -->
              <div class="method-card">
                <div class="method-header">
                  <span class="mdi mdi-cellphone method-icon"></span>
                  <h4>方法2：スマホでスキャン</h4>
                </div>
                <p class="method-description">
                  スマホのカメラでバーコードを読み取ります。<br>
                  商品棚を見ながら作業できるので便利です。
                </p>
                <div class="method-steps">
                  <div class="method-step">
                    <span class="step-badge">1</span>
                    <span>スマホで値札作成ページにログイン</span>
                  </div>
                  <div class="method-step">
                    <span class="step-badge">2</span>
                    <span>「バーコードをスキャン」ボタンをタップ</span>
                  </div>
                  <div class="method-step">
                    <span class="step-badge">3</span>
                    <span>カメラでバーコードを読み取る</span>
                  </div>
                  <div class="method-step">
                    <span class="step-badge">4</span>
                    <span>PCのカートに自動的に追加される</span>
                  </div>
                </div>
                <div class="method-note info">
                  <span class="mdi mdi-information"></span>
                  詳しくは<NuxtLink to="/docs/mobile-scanner-guide" class="inline-link">スマホスキャナーの使い方</NuxtLink>をご覧ください
                </div>
              </div>

              <!-- 方法3: 商品一覧から選択 -->
              <div class="method-card">
                <div class="method-header">
                  <span class="mdi mdi-table method-icon"></span>
                  <h4>方法3：商品一覧から選択</h4>
                </div>
                <p class="method-description">
                  画面の商品一覧テーブルから商品を探して追加します。
                </p>
                <div class="method-steps">
                  <div class="method-step">
                    <span class="step-badge">1</span>
                    <span>商品名検索やカテゴリーで商品を絞り込む</span>
                  </div>
                  <div class="method-step">
                    <span class="step-badge">2</span>
                    <span>商品の「追加」ボタンをクリック</span>
                  </div>
                  <div class="method-step">
                    <span class="step-badge">3</span>
                    <span>カートに追加される</span>
                  </div>
                </div>
                <div class="method-note">
                  <span class="mdi mdi-lightbulb-on"></span>
                  <strong>便利：</strong>商品名検索は入力するとリアルタイムで絞り込まれます
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ステップ2: 商品を編集（必要な場合） -->
        <div class="card step-card">
          <div class="step-header">
            <div class="step-number">2</div>
            <h3>商品情報を編集する（必要な場合）</h3>
          </div>
          <div class="step-content">
            <p class="step-description">
              値札に表示する<strong>商品名や価格を変更したい場合</strong>は、カート内の商品を編集できます。
            </p>
            <div class="edit-flow">
              <div class="edit-step">
                <span class="mdi mdi-numeric-1-circle"></span>
                <p>カート内の商品の<strong>鉛筆マーク（編集ボタン）</strong>をクリック</p>
              </div>
              <div class="edit-arrow">↓</div>
              <div class="edit-step">
                <span class="mdi mdi-numeric-2-circle"></span>
                <p>編集画面が開く</p>
              </div>
              <div class="edit-arrow">↓</div>
              <div class="edit-step">
                <span class="mdi mdi-numeric-3-circle"></span>
                <p>商品名、ブランド名、価格、説明などを変更</p>
              </div>
              <div class="edit-arrow">↓</div>
              <div class="edit-step">
                <span class="mdi mdi-numeric-4-circle"></span>
                <p>「保存」ボタンをクリック</p>
              </div>
            </div>
            <div class="important-note">
              <span class="mdi mdi-alert-circle"></span>
              <strong>注意：</strong>ここでの編集は値札にのみ反映され、元の商品データは変更されません
            </div>
          </div>
        </div>

        <!-- ステップ3: 印刷またご配信 -->
        <div class="card step-card">
          <div class="step-header">
            <div class="step-number">3</div>
            <h3>印刷または店舗配信</h3>
          </div>
          <div class="step-content">
            <p class="step-description">
              商品を選び終わったら、<strong>2つの方法</strong>で値札を出力できます。
            </p>

            <div class="output-methods">
              <!-- 印刷プレビュー -->
              <div class="output-card print">
                <div class="output-header">
                  <span class="mdi mdi-printer"></span>
                  <h4>印刷プレビュー</h4>
                </div>
                <p class="output-description">
                  <strong>自分で印刷する場合</strong>はこちらを使います。<br>
                  値札のレイアウトを確認してから印刷できます。
                </p>
                <div class="output-steps">
                  <div class="output-step">1. カート下部の「印刷プレビュー」ボタンをクリック</div>
                  <div class="output-step">2. 値札のレイアウトを確認</div>
                  <div class="output-step">3. 「印刷」ボタンで印刷</div>
                </div>
              </div>

              <!-- 店舗配信 -->
              <div class="output-card distribute">
                <div class="output-header">
                  <span class="mdi mdi-send"></span>
                  <h4>店舗配信</h4>
                </div>
                <p class="output-description">
                  <strong>他の店舗に値札を送る場合</strong>はこちらを使います。<br>
                  本部から各店舗に値札を配信できます。
                </p>
                <div class="output-steps">
                  <div class="output-step">1. カート下部の「店舗配信」ボタンをクリック</div>
                  <div class="output-step">2. 配信先の店舗を選択</div>
                  <div class="output-step">3. 期限を設定して配信</div>
                </div>
                <div class="output-note">
                  <span class="mdi mdi-information"></span>
                  詳しくは<NuxtLink to="/docs/price-label-notification" class="inline-link">値札配信通知システム</NuxtLink>をご覧ください
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- よくある操作 -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-star section-icon"></span>
          <h2>よくある操作</h2>
        </div>
        
        <div class="operation-list">
          <!-- カートから削除 -->
          <div class="operation-card">
            <div class="operation-header">
              <span class="mdi mdi-delete"></span>
              <h3>カートから商品を削除</h3>
            </div>
            <p>カート内の商品の<strong>ゴミ箱マーク（削除ボタン）</strong>をクリックします。</p>
          </div>

          <!-- カートをクリア -->
          <div class="operation-card">
            <div class="operation-header">
              <span class="mdi mdi-delete-sweep"></span>
              <h3>カート内をすべてクリア</h3>
            </div>
            <p>カート上部の<strong>「すべてクリア」ボタン</strong>をクリックします。全商品が一度に削除されます。</p>
          </div>

          <!-- 商品名で検索 -->
          <div class="operation-card">
            <div class="operation-header">
              <span class="mdi mdi-magnify"></span>
              <h3>商品名で検索</h3>
            </div>
            <p>「商品名で検索」欄に<strong>商品名の一部を入力</strong>すると、リアルタイムで絞り込まれます。</p>
          </div>

          <!-- カテゴリーで絞り込み -->
          <div class="operation-card">
            <div class="operation-header">
              <span class="mdi mdi-filter-variant"></span>
              <h3>カテゴリーで絞り込み</h3>
            </div>
            <p>「カテゴリー」のドロップダウンから<strong>カテゴリーを選択</strong>すると、そのカテゴリーの商品だけが表示されます。</p>
          </div>
        </div>
      </section>

      <!-- ログインについて -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-account-lock section-icon"></span>
          <h2>ログインについて</h2>
        </div>
        <div class="card">
          <div class="login-info">
            <div class="login-status">
              <div class="status-item logged-in">
                <span class="mdi mdi-check-circle"></span>
                <div>
                  <h4>ログインしている場合</h4>
                  <p>カートが<strong>自動的に保存</strong>され、スマホとPCで<strong>同期</strong>されます。</p>
                  <p class="status-badge success">
                    <span class="mdi mdi-cloud-check"></span>
                    カート同期ON
                  </p>
                </div>
              </div>

              <div class="status-item logged-out">
                <span class="mdi mdi-alert"></span>
                <div>
                  <h4>ログインしていない場合</h4>
                  <p>値札作成は使えますが、カートは<strong>保存されません</strong>。ページを閉じるとカート内容が消えます。</p>
                  <p class="status-badge warning">
                    <span class="mdi mdi-cloud-off"></span>
                    カート同期OFF
                  </p>
                </div>
              </div>
            </div>

            <div class="login-note">
              <span class="mdi mdi-lightbulb-on"></span>
              <strong>おすすめ：</strong>ログインして使用すると、作業途中でもカートが保存されるので安心です
            </div>
          </div>
        </div>
      </section>

      <!-- よくある質問 -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-help-circle section-icon"></span>
          <h2>よくある質問</h2>
        </div>
        
        <div class="faq-list">
          <div class="faq-item">
            <div class="faq-question">
              <span class="mdi mdi-chevron-right"></span>
              <strong>Q. バーコードをスキャンしても何も起きません</strong>
            </div>
            <div class="faq-answer">
              <p>
                バーコード検索欄が選択されているか確認してください。<br>
                画面上部の「バーコードをスキャン」と書かれた入力欄をクリックしてから、再度スキャンしてください。
              </p>
            </div>
          </div>

          <div class="faq-item">
            <div class="faq-question">
              <span class="mdi mdi-chevron-right"></span>
              <strong>Q. スキャンしたが「商品が見つかりませんでした」と表示される</strong>
            </div>
            <div class="faq-answer">
              <p>
                その商品がシステムに登録されていない可能性があります。<br>
                CSV管理画面から商品データを確認・追加してください。
              </p>
            </div>
          </div>

          <div class="faq-item">
            <div class="faq-question">
              <span class="mdi mdi-chevron-right"></span>
              <strong>Q. カートに追加した商品の価格や名前を変更できますか？</strong>
            </div>
            <div class="faq-answer">
              <p>
                はい、できます。カート内の商品の鉛筆マーク（編集ボタン）をクリックして編集してください。<br>
                ただし、この変更は値札にのみ反映され、元の商品データは変更されません。
              </p>
            </div>
          </div>

          <div class="faq-item">
            <div class="faq-question">
              <span class="mdi mdi-chevron-right"></span>
              <strong>Q. 同じ商品を複数枚印刷したい</strong>
            </div>
            <div class="faq-answer">
              <p>
                同じ商品を何度もカートに追加することはできません。<br>
                印刷プレビュー画面で、ブラウザの印刷設定から「部数」を指定してください。
              </p>
            </div>
          </div>

          <div class="faq-item">
            <div class="faq-question">
              <span class="mdi mdi-chevron-right"></span>
              <strong>Q. カートに入れた商品が消えてしまった</strong>
            </div>
            <div class="faq-answer">
              <p>
                ログインしていない状態では、ページを閉じるとカートの内容が消えます。<br>
                ログインすると自動的にカートが保存されるようになります。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false
})
</script>

<style scoped>
.docs-container {
  min-height: 100vh;
  background: #f9fafb;
}

.header {
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: #f3f4f6;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.back-button:hover {
  background: #e5e7eb;
}

.header h1 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.section {
  margin-bottom: 3rem;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.section-icon {
  font-size: 2rem;
  color: #3b82f6;
}

.section-icon.success {
  color: #10b981;
}

.section-header h2 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.large-text {
  font-size: 1.25rem;
  line-height: 1.8;
  color: #374151;
  margin: 0;
}

.large-text strong {
  color: #1f2937;
  font-weight: 600;
}

.description {
  font-size: 1rem;
  color: #6b7280;
  margin: 0 0 1.5rem 0;
}

/* 画面レイアウト */
.screen-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.layout-item {
  background: #f9fafb;
  border-radius: 8px;
  padding: 1.5rem;
  border: 2px solid #e5e7eb;
}

.layout-item.left {
  border-color: #3b82f6;
}

.layout-item.right {
  border-color: #10b981;
}

.layout-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.layout-header .mdi {
  font-size: 1.5rem;
  color: #3b82f6;
}

.layout-item.right .layout-header .mdi {
  color: #10b981;
}

.layout-header h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.layout-item ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.layout-item li {
  padding: 0.5rem 0;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.layout-item li::before {
  content: "•";
  color: #3b82f6;
  font-weight: bold;
  font-size: 1.25rem;
}

.layout-item.right li::before {
  color: #10b981;
}

/* ステップカード */
.step-card {
  margin-bottom: 2rem;
}

.step-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.step-number {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem;
  font-weight: 700;
  flex-shrink: 0;
}

.step-header h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.step-content {
  padding-left: 72px;
}

.step-description {
  font-size: 1.125rem;
  color: #374151;
  line-height: 1.8;
  margin: 0 0 1.5rem 0;
}

.step-description strong {
  color: #1f2937;
  font-weight: 600;
}

/* 方法リスト */
.method-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.method-card {
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
}

.method-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.method-icon {
  font-size: 2rem;
  color: #3b82f6;
}

.method-header h4 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  flex: 1;
}

.recommended-badge {
  background: #10b981;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.method-description {
  font-size: 1rem;
  color: #6b7280;
  line-height: 1.7;
  margin: 0 0 1rem 0;
}

.method-steps {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.method-step {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: white;
  border-radius: 8px;
  color: #374151;
}

.step-badge {
  width: 28px;
  height: 28px;
  background: #3b82f6;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.875rem;
  flex-shrink: 0;
}

.method-note {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 1rem;
  background: #dbeafe;
  border-left: 4px solid #3b82f6;
  border-radius: 8px;
}

.method-note.info {
  background: #fef3c7;
  border-left-color: #f59e0b;
}

.method-note .mdi {
  font-size: 1.25rem;
  color: #1e40af;
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.method-note.info .mdi {
  color: #92400e;
}

.method-note strong {
  color: #1e3a8a;
}

.method-note.info strong {
  color: #78350f;
}

.inline-link {
  color: #3b82f6;
  text-decoration: underline;
  font-weight: 600;
}

.inline-link:hover {
  color: #2563eb;
}

/* 編集フロー */
.edit-flow {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 1.5rem 0;
}

.edit-step {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  background: #f9fafb;
  border-radius: 8px;
  border-left: 4px solid #3b82f6;
}

.edit-step .mdi {
  font-size: 2rem;
  color: #3b82f6;
}

.edit-step p {
  margin: 0;
  font-size: 1rem;
  color: #374151;
}

.edit-arrow {
  text-align: center;
  color: #9ca3af;
  font-size: 1.5rem;
  font-weight: bold;
}

/* 重要な注意 */
.important-note {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
  border-radius: 8px;
  margin-top: 1.5rem;
}

.important-note .mdi {
  font-size: 1.5rem;
  color: #f59e0b;
  flex-shrink: 0;
}

.important-note strong {
  color: #92400e;
}

/* 出力方法 */
.output-methods {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.output-card {
  background: #f9fafb;
  border-radius: 12px;
  padding: 1.5rem;
  border: 2px solid #e5e7eb;
}

.output-card.print {
  border-color: #10b981;
}

.output-card.distribute {
  border-color: #3b82f6;
}

.output-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.output-header .mdi {
  font-size: 2rem;
  color: #10b981;
}

.output-card.distribute .output-header .mdi {
  color: #3b82f6;
}

.output-header h4 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.output-description {
  font-size: 1rem;
  color: #6b7280;
  line-height: 1.7;
  margin: 0 0 1rem 0;
}

.output-steps {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.output-step {
  padding: 0.75rem;
  background: white;
  border-radius: 6px;
  font-size: 0.95rem;
  color: #374151;
}

.output-note {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.75rem;
  background: white;
  border-radius: 6px;
  font-size: 0.875rem;
  color: #6b7280;
}

.output-note .mdi {
  font-size: 1.125rem;
  color: #3b82f6;
}

/* よくある操作 */
.operation-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.operation-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border-top: 4px solid #3b82f6;
}

.operation-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.operation-header .mdi {
  font-size: 1.75rem;
  color: #3b82f6;
}

.operation-header h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.operation-card p {
  font-size: 0.95rem;
  color: #6b7280;
  line-height: 1.7;
  margin: 0;
}

/* ログイン情報 */
.login-info {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.login-status {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.status-item {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: #f9fafb;
  border-radius: 12px;
  border: 2px solid #e5e7eb;
}

.status-item.logged-in {
  border-color: #10b981;
}

.status-item.logged-out {
  border-color: #f59e0b;
}

.status-item > .mdi {
  font-size: 2rem;
  flex-shrink: 0;
}

.status-item.logged-in > .mdi {
  color: #10b981;
}

.status-item.logged-out > .mdi {
  color: #f59e0b;
}

.status-item h4 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
}

.status-item p {
  font-size: 0.95rem;
  color: #6b7280;
  line-height: 1.7;
  margin: 0 0 0.75rem 0;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 600;
}

.status-badge.success {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.warning {
  background: #fef3c7;
  color: #92400e;
}

.login-note {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  background: #dbeafe;
  border-left: 4px solid #3b82f6;
  border-radius: 8px;
}

.login-note .mdi {
  font-size: 1.25rem;
  color: #1e40af;
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.login-note strong {
  color: #1e3a8a;
}

/* よくある質問 */
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.faq-item {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.faq-question {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #1f2937;
  margin-bottom: 0.75rem;
}

.faq-question .mdi {
  color: #3b82f6;
  font-size: 1.25rem;
}

.faq-answer {
  padding-left: 1.75rem;
}

.faq-answer p {
  font-size: 0.95rem;
  color: #6b7280;
  line-height: 1.7;
  margin: 0;
}

/* レスポンシブ */
@media (max-width: 768px) {
  .header h1 {
    font-size: 1.25rem;
  }
  
  .section-header h2 {
    font-size: 1.5rem;
  }
  
  .large-text {
    font-size: 1.125rem;
  }
  
  .screen-layout,
  .output-methods,
  .login-status {
    grid-template-columns: 1fr;
  }
  
  .step-content {
    padding-left: 0;
  }
}
</style>



