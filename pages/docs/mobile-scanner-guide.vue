<template>
  <div class="docs-container">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-content">
        <button @click="$router.push('/')" class="back-button">
          <span class="mdi mdi-arrow-left"></span>
          ホームに戻る
        </button>
        <h1>📱 スマホスキャナーの使い方</h1>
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
            スマホでバーコードをスキャンすると、<strong>自動的にPCのカートに商品が追加</strong>されます。<br>
            PCとスマホが<strong>リアルタイムで連動</strong>するので、効率的に値札作成ができます。
          </p>
        </div>
      </section>

      <!-- こんな時に便利 -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-lightbulb-on-outline section-icon success"></span>
          <h2>こんな時に便利</h2>
        </div>
        <div class="benefit-cards">
          <div class="benefit-card">
            <span class="mdi mdi-barcode-scan benefit-icon"></span>
            <h3>商品棚からスキャン</h3>
            <p>店舗の商品棚を見ながらスマホでスキャン。わざわざPCの前に戻る必要がありません。</p>
          </div>
          <div class="benefit-card">
            <span class="mdi mdi-clock-fast benefit-icon"></span>
            <h3>素早く商品追加</h3>
            <p>バーコードを読み取るだけで商品が追加されるので、手入力より圧倒的に速いです。</p>
          </div>
          <div class="benefit-card">
            <span class="mdi mdi-account-multiple benefit-icon"></span>
            <h3>2人で作業できる</h3>
            <p>1人がスマホでスキャン、もう1人がPCで編集。分業で効率アップします。</p>
          </div>
        </div>
      </section>

      <!-- 使い方 -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-format-list-numbered section-icon"></span>
          <h2>使い方</h2>
        </div>
        
        <!-- ステップ1: ログイン -->
        <div class="card step-card">
          <div class="step-header">
            <div class="step-number">1</div>
            <h3>スマホでログイン</h3>
          </div>
          <div class="step-content">
            <p class="step-description">
              スマホのブラウザで<strong>値札作成ページにアクセス</strong>し、<strong>PCと同じアカウント</strong>でログインします。
            </p>
            <div class="important-note">
              <span class="mdi mdi-alert-circle"></span>
              <strong>重要：</strong>PCと同じメールアドレスでログインしてください
            </div>
          </div>
        </div>

        <!-- ステップ2: カメラボタンを押す -->
        <div class="card step-card">
          <div class="step-header">
            <div class="step-number">2</div>
            <h3>カメラボタンを押す</h3>
          </div>
          <div class="step-content">
            <p class="step-description">
              画面中央の<strong>「バーコードをスキャン」ボタン</strong>をタップします。
            </p>
            <div class="screenshot-container">
              <img src="/images/mobile-cart.png" alt="スマホホーム画面" class="screenshot">
              <div class="screenshot-caption">
                <span class="mdi mdi-arrow-up"></span>
                このボタンをタップ
              </div>
            </div>
          </div>
        </div>

        <!-- ステップ3: バーコードをスキャン -->
        <div class="card step-card">
          <div class="step-header">
            <div class="step-number">3</div>
            <h3>バーコードをスキャン</h3>
          </div>
          <div class="step-content">
            <p class="step-description">
              カメラが起動したら、<strong>白い枠内にバーコードを合わせます</strong>。<br>
              自動的に読み取られ、ピッと音が鳴ります。
            </p>
            <div class="screenshot-container">
              <img src="/images/mobile-camera.png" alt="カメラスキャン画面" class="screenshot">
              <div class="screenshot-caption">
                <span class="mdi mdi-arrow-up"></span>
                白い枠内にバーコードを合わせる
              </div>
            </div>
            <div class="tips-box">
              <div class="tips-header">
                <span class="mdi mdi-lightbulb"></span>
                <strong>コツ</strong>
              </div>
              <ul>
                <li>バーコードを枠内に収める</li>
                <li>明るい場所でスキャンする</li>
                <li>スマホを動かさずに固定する</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- ステップ4: カートに追加される -->
        <div class="card step-card">
          <div class="step-header">
            <div class="step-number">4</div>
            <h3>カートに追加される</h3>
          </div>
          <div class="step-content">
            <p class="step-description">
              スキャン成功すると、<strong>スマホのカートに商品が表示</strong>されます。<br>
              同時に、<strong>PCのカートにも自動的に追加</strong>されます！
            </p>
            <div class="screenshot-container">
              <img src="/images/mobile-home.png" alt="カート画面" class="screenshot">
              <div class="screenshot-caption">
                <span class="mdi mdi-check-circle"></span>
                商品が追加されました
              </div>
            </div>
          </div>
        </div>

        <!-- ステップ5: PCで確認・編集 -->
        <div class="card step-card">
          <div class="step-header">
            <div class="step-number">5</div>
            <h3>PCで確認・編集</h3>
          </div>
          <div class="step-content">
            <p class="step-description">
              PCの画面を見ると、<strong>スマホでスキャンした商品がカートに入っています</strong>。<br>
              そのまま値札の編集やプレビューができます。
            </p>
            <div class="screenshot-container">
              <img src="/images/pc-home.png" alt="PC画面" class="screenshot pc-screenshot">
              <div class="screenshot-caption">
                <span class="mdi mdi-check-circle"></span>
                PCのカートにも自動的に追加されています
              </div>
            </div>
            <div class="success-box">
              <span class="mdi mdi-check-circle-outline"></span>
              <div>
                <strong>自動同期完了！</strong>
                <p>スマホでスキャン → PCで編集という流れで作業できます</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- PCとスマホの連動の仕組み -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-sync section-icon"></span>
          <h2>PCとスマホの連動の仕組み</h2>
        </div>
        <div class="card">
          <div class="sync-flow">
            <div class="sync-step">
              <div class="sync-icon mobile">
                <span class="mdi mdi-cellphone"></span>
              </div>
              <p class="sync-label">スマホでスキャン</p>
              <p class="sync-description">バーコードを読み取る</p>
            </div>
            <div class="sync-arrow">
              <span class="mdi mdi-arrow-right"></span>
            </div>
            <div class="sync-step">
              <div class="sync-icon cloud">
                <span class="mdi mdi-cloud"></span>
              </div>
              <p class="sync-label">クラウドに保存</p>
              <p class="sync-description">即座にデータを送信</p>
            </div>
            <div class="sync-arrow">
              <span class="mdi mdi-arrow-right"></span>
            </div>
            <div class="sync-step">
              <div class="sync-icon pc">
                <span class="mdi mdi-monitor"></span>
              </div>
              <p class="sync-label">PCに反映</p>
              <p class="sync-description">リアルタイムで表示</p>
            </div>
          </div>

          <div class="tech-note">
            <div class="tech-note-header">
              <span class="mdi mdi-information"></span>
              <strong>技術的な説明</strong>
            </div>
            <p>
              FirebaseのFirestore（データベース）を使用して、<strong>リアルタイム同期</strong>を実現しています。
              スマホで商品を追加すると、Firestoreに保存され、PCはその変更を即座に検知して画面を更新します。
            </p>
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
              <strong>Q. スマホとPCで違うアカウントでログインしています</strong>
            </div>
            <div class="faq-answer">
              <p>
                同じアカウントでログインする必要があります。一度ログアウトして、<strong>PCと同じメールアドレス</strong>でログインし直してください。
              </p>
            </div>
          </div>

          <div class="faq-item">
            <div class="faq-question">
              <span class="mdi mdi-chevron-right"></span>
              <strong>Q. スキャンしてもPCに反映されません</strong>
            </div>
            <div class="faq-answer">
              <p>
                以下を確認してください：<br>
                ① PCとスマホで同じアカウントでログインしているか<br>
                ② インターネット接続が正常か<br>
                ③ PCのブラウザを一度リロード（更新）してみる
              </p>
            </div>
          </div>

          <div class="faq-item">
            <div class="faq-question">
              <span class="mdi mdi-chevron-right"></span>
              <strong>Q. カメラが起動しません</strong>
            </div>
            <div class="faq-answer">
              <p>
                ブラウザのカメラ権限を許可してください。設定から「カメラへのアクセス」を有効にする必要があります。
              </p>
            </div>
          </div>

          <div class="faq-item">
            <div class="faq-question">
              <span class="mdi mdi-chevron-right"></span>
              <strong>Q. バーコードが読み取れません</strong>
            </div>
            <div class="faq-answer">
              <p>
                明るい場所で、白い枠内にバーコードを収めてください。スマホを固定して、バーコードが鮮明に映るようにしましょう。
              </p>
            </div>
          </div>

          <div class="faq-item">
            <div class="faq-question">
              <span class="mdi mdi-chevron-right"></span>
              <strong>Q. スマホでもカートの商品を削除できますか？</strong>
            </div>
            <div class="faq-answer">
              <p>
                はい、できます。各商品の右側にある赤いゴミ箱ボタンをタップすると削除できます。PCのカートからも同時に削除されます。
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

/* 便利な場面カード */
.benefit-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.benefit-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border-top: 4px solid #10b981;
}

.benefit-icon {
  font-size: 3rem;
  color: #10b981;
  display: block;
  margin-bottom: 1rem;
}

.benefit-card h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.75rem 0;
}

.benefit-card p {
  font-size: 0.95rem;
  color: #6b7280;
  line-height: 1.6;
  margin: 0;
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

/* スクリーンショット */
.screenshot-container {
  text-align: center;
  margin: 2rem 0;
}

.screenshot {
  max-width: 350px;
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.15);
  border: 1px solid #e5e7eb;
}

.pc-screenshot {
  max-width: 800px;
}

.screenshot-caption {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1rem;
  font-size: 1rem;
  color: #3b82f6;
  font-weight: 600;
}

.screenshot-caption .mdi {
  font-size: 1.5rem;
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

/* コツボックス */
.tips-box {
  background: #dbeafe;
  border-left: 4px solid #3b82f6;
  border-radius: 8px;
  padding: 1rem 1.5rem;
  margin-top: 1.5rem;
}

.tips-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  color: #1e40af;
}

.tips-header .mdi {
  font-size: 1.25rem;
}

.tips-box ul {
  margin: 0;
  padding-left: 1.5rem;
  color: #1e3a8a;
}

.tips-box li {
  margin-bottom: 0.5rem;
  line-height: 1.6;
}

/* 成功ボックス */
.success-box {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.5rem;
  background: #d1fae5;
  border-left: 4px solid #10b981;
  border-radius: 8px;
  margin-top: 1.5rem;
}

.success-box .mdi {
  font-size: 2rem;
  color: #10b981;
  flex-shrink: 0;
}

.success-box strong {
  font-size: 1.125rem;
  color: #065f46;
  display: block;
  margin-bottom: 0.5rem;
}

.success-box p {
  color: #047857;
  margin: 0;
  line-height: 1.6;
}

/* 同期フロー */
.sync-flow {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  padding: 2rem;
  flex-wrap: wrap;
}

.sync-step {
  text-align: center;
  flex: 1;
  min-width: 150px;
}

.sync-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.75rem;
}

.sync-icon.mobile {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.sync-icon.cloud {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
}

.sync-icon.pc {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
}

.sync-icon .mdi {
  font-size: 2.5rem;
  color: white;
}

.sync-label {
  font-size: 1.125rem;
  color: #1f2937;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
}

.sync-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.sync-arrow {
  color: #9ca3af;
  font-size: 2rem;
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .sync-arrow {
    display: none;
  }
  
  .sync-flow {
    flex-direction: column;
  }
}

/* 技術ノート */
.tech-note {
  margin-top: 2rem;
  padding: 1.5rem;
  background: #f3f4f6;
  border-radius: 8px;
}

.tech-note-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  color: #1f2937;
}

.tech-note-header .mdi {
  font-size: 1.25rem;
  color: #3b82f6;
}

.tech-note p {
  font-size: 0.95rem;
  color: #4b5563;
  line-height: 1.7;
  margin: 0;
}

.tech-note strong {
  color: #1f2937;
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

.faq-answer strong {
  color: #1f2937;
  font-weight: 600;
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
  
  .step-content {
    padding-left: 0;
  }
  
  .screenshot {
    max-width: 100%;
  }
  
  .benefit-cards {
    grid-template-columns: 1fr;
  }
}
</style>

