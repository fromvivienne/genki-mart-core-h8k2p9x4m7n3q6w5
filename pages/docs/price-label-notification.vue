<template>
  <div class="docs-container">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-content">
        <button @click="$router.push('/')" class="back-button">
          <span class="mdi mdi-arrow-left"></span>
          ホームに戻る
        </button>
        <h1>値札配信通知システム</h1>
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
            作成した値札を各店舗に伝えるための仕組みです。
          </p>
        </div>
      </section>

      <!-- 今までの仕組み -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-history section-icon"></span>
          <h2>今までの仕組み</h2>
        </div>
        <div class="card">
          <div class="old-system-flow">
            <div class="old-flow-step">
              <div class="old-flow-icon">
                <span class="mdi mdi-account"></span>
              </div>
              <p class="flow-label">担当者</p>
            </div>
            <div class="old-flow-arrow">
              <span class="mdi mdi-arrow-right"></span>
            </div>
            <div class="old-flow-step">
              <div class="old-flow-icon">
                <span class="mdi mdi-file-pdf-box"></span>
              </div>
              <p class="flow-label">PDF作成</p>
            </div>
            <div class="old-flow-arrow">
              <span class="mdi mdi-arrow-right"></span>
            </div>
            <div class="old-flow-step">
              <div class="old-flow-icon">
                <span class="mdi mdi-email"></span>
              </div>
              <p class="flow-label">メール送信</p>
            </div>
            <div class="old-flow-arrow">
              <span class="mdi mdi-arrow-right"></span>
            </div>
            <div class="old-flow-step">
              <div class="old-flow-icon">
                <span class="mdi mdi-store"></span>
              </div>
              <p class="flow-label">各店舗</p>
            </div>
          </div>
        </div>
      </section>

      <!-- システムを使った際の値札通知について -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-lightbulb-on-outline section-icon success"></span>
          <h2>システムを使った際の値札通知について</h2>
        </div>
        <div class="card card-with-note">
          <div class="old-system-flow">
            <div class="old-flow-step">
              <div class="old-flow-icon">
                <span class="mdi mdi-account"></span>
              </div>
              <p class="flow-label">担当者</p>
              <p class="flow-description">値札を作成</p>
            </div>
            <div class="old-flow-arrow">
              <span class="mdi mdi-arrow-right"></span>
            </div>
            <div class="old-flow-step">
              <div class="old-flow-icon">
                <span class="mdi mdi-file-pdf-box"></span>
              </div>
              <p class="flow-label">値札情報作成</p>
            </div>
            <div class="old-flow-arrow">
              <span class="mdi mdi-arrow-right"></span>
            </div>
            <div class="old-flow-step">
              <div class="new-flow-icon">
                <span class="mdi mdi-monitor"></span>
              </div>
              <p class="flow-label">画面内通知</p>
              <p class="flow-description">通知を送信</p>
            </div>
            <div class="old-flow-arrow">
              <span class="mdi mdi-arrow-right"></span>
            </div>
            <div class="old-flow-step">
              <div class="old-flow-icon">
                <span class="mdi mdi-store"></span>
              </div>
              <p class="flow-label">各店舗</p>
              <p class="flow-description">PDFを印刷</p>
            </div>
          </div>
          <div class="card-note">
            ※各店舗で値札を作成することも可能
          </div>
        </div>
      </section>

      <!-- PC/WebアプリでのPush通知の仕組み -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-web section-icon"></span>
          <h2>PC/WebアプリでのPush通知の仕組み</h2>
        </div>
        <div class="card">
          <div class="tech-explanation">
            <div class="tech-item">
              <div class="tech-icon">
                <span class="mdi mdi-google-chrome"></span>
              </div>
              <div class="tech-content">
                <h3>Web Push API（ブラウザ通知）</h3>
                <p>
                  PCのブラウザ（Chrome、Edge、Firefox等）で動作する通知機能です。
                  <strong>ブラウザが開いていなくても、デスクトップに通知が表示されます。</strong>
                </p>
                <div class="tech-details">
                  <div class="detail-item">
                    <span class="mdi mdi-check-circle success"></span>
                    <span>ブラウザが閉じていても通知可能（Service Worker使用）</span>
                  </div>
                  <div class="detail-item">
                    <span class="mdi mdi-check-circle success"></span>
                    <span>デスクトップの右下に通知が表示される</span>
                  </div>
                  <div class="detail-item">
                    <span class="mdi mdi-information warning"></span>
                    <span>初回のみ、ブラウザから通知の許可が必要</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="tech-item">
              <div class="tech-icon">
                <span class="mdi mdi-firebase"></span>
              </div>
              <div class="tech-content">
                <h3>Firebase Cloud Messaging (FCM)</h3>
                <p>
                  Googleが提供するPush通知サービスです。Webアプリでも利用でき、
                  <strong>Firebaseと連携して簡単に実装できます。</strong>
                </p>
                <div class="tech-details">
                  <div class="detail-item">
                    <span class="mdi mdi-check-circle success"></span>
                    <span>無料で利用可能</span>
                  </div>
                  <div class="detail-item">
                    <span class="mdi mdi-check-circle success"></span>
                    <span>既存のFirebaseプロジェクトと統合可能</span>
                  </div>
                  <div class="detail-item">
                    <span class="mdi mdi-check-circle success"></span>
                    <span>通知の開封状況を追跡可能</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="tech-item">
              <div class="tech-icon">
                <span class="mdi mdi-numeric-1-circle"></span>
              </div>
              <div class="tech-content">
                <h3>ブラウザタブのバッジ表示</h3>
                <p>
                  Push通知に加えて、<strong>ブラウザのタブに未読件数を表示</strong>することで、
                  視覚的に未処理タスクを認識できます。
                </p>
                <div class="tech-details">
                  <div class="detail-item">
                    <span class="mdi mdi-check-circle success"></span>
                    <span>タブに「3件」のように数字を表示</span>
                  </div>
                  <div class="detail-item">
                    <span class="mdi mdi-check-circle success"></span>
                    <span>ブラウザのタイトルバーにも表示可能</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="notification-flow-diagram">
            <h3 class="diagram-title">通知の流れ</h3>
            <div class="diagram">
              <div class="diagram-step">
                <div class="diagram-icon">
                  <span class="mdi mdi-server"></span>
                </div>
                <p>1. 本部が値札を配信</p>
              </div>
              <div class="diagram-arrow">
                <span class="mdi mdi-arrow-right"></span>
              </div>
              <div class="diagram-step">
                <div class="diagram-icon">
                  <span class="mdi mdi-firebase"></span>
                </div>
                <p>2. Firebaseが通知を送信</p>
              </div>
              <div class="diagram-arrow">
                <span class="mdi mdi-arrow-right"></span>
              </div>
              <div class="diagram-step">
                <div class="diagram-icon">
                  <span class="mdi mdi-bell"></span>
                </div>
                <p>3. PCのデスクトップに通知表示</p>
              </div>
              <div class="diagram-arrow">
                <span class="mdi mdi-arrow-right"></span>
              </div>
              <div class="diagram-step">
                <div class="diagram-icon">
                  <span class="mdi mdi-open-in-new"></span>
                </div>
                <p>4. クリックでアプリを開く</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 本部側のダッシュボード -->
      <section class="section">
        <div class="section-header">
          <span class="mdi mdi-view-dashboard section-icon"></span>
          <h2>本部側のダッシュボード</h2>
        </div>
        <div class="card">
          <p class="description">各店舗の進捗状況をリアルタイムで確認できます</p>
          <div class="dashboard-demo">
            <div class="dashboard-header">
              <h3>年末セール値札（期限: 2025/11/30 18:00）</h3>
              <div class="dashboard-stats">
                <span class="stat success">完了: 1店舗</span>
                <span class="stat warning">作業中: 1店舗</span>
                <span class="stat danger">未対応: 1店舗</span>
              </div>
            </div>
            <table class="status-table">
              <thead>
                <tr>
                  <th>店舗</th>
                  <th>状態</th>
                  <th>確認時刻</th>
                  <th>完了時刻</th>
                  <th>担当者</th>
                </tr>
              </thead>
              <tbody>
                <tr class="status-completed">
                  <td>Store1</td>
                  <td>
                    <span class="status-badge success">
                      <span class="mdi mdi-check-circle"></span>
                      完了
                    </span>
                  </td>
                  <td>11/28 09:00</td>
                  <td>11/28 10:30</td>
                  <td>Staff1</td>
                </tr>
                <tr class="status-printed">
                  <td>Store2</td>
                  <td>
                    <span class="status-badge warning">
                      <span class="mdi mdi-printer"></span>
                      印刷済み
                    </span>
                  </td>
                  <td>11/28 08:45</td>
                  <td>-</td>
                  <td>Staff2</td>
                </tr>
                <tr class="status-pending">
                  <td>Store3</td>
                  <td>
                    <span class="status-badge danger">
                      <span class="mdi mdi-alert"></span>
                      未読
                    </span>
                  </td>
                  <td>-</td>
                  <td>-</td>
                  <td>-</td>
                </tr>
              </tbody>
            </table>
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

.section-icon.warning {
  color: #f59e0b;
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

.card-with-note {
  position: relative;
  padding-bottom: 3.5rem;
}

.card-note {
  position: absolute;
  bottom: 1rem;
  right: 1.5rem;
  font-size: 0.875rem;
  color: #6b7280;
  font-style: italic;
}

.large-text {
  font-size: 1.25rem;
  line-height: 1.8;
  color: #374151;
  margin: 0;
}

.description {
  font-size: 1rem;
  color: #6b7280;
  margin: 0 0 1.5rem 0;
}

/* 今までの仕組み */
.old-system-flow {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 2rem;
  padding: 2rem;
  flex-wrap: wrap;
}

.old-flow-step {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 160px;
}

.old-flow-icon {
  width: 80px;
  height: 80px;
  background: #e5e7eb;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.75rem;
  flex-shrink: 0;
}

.old-flow-icon .mdi {
  font-size: 2.5rem;
  color: #6b7280;
}

.new-flow-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.75rem;
  flex-shrink: 0;
}

.new-flow-icon .mdi {
  font-size: 2.5rem;
  color: white;
}

.flow-label {
  font-size: 1rem;
  color: #1f2937;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.flow-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
}

.old-flow-arrow {
  color: #9ca3af;
  font-size: 2rem;
  margin-top: 40px;
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .old-flow-arrow {
    display: none;
  }
  
  .old-system-flow {
    flex-direction: column;
    gap: 1rem;
  }
}

/* 課題カード（削除または別の用途に） */
.problem-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.problem-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border-top: 4px solid #f59e0b;
}

.problem-icon {
  font-size: 3rem;
  color: #f59e0b;
  display: block;
  margin-bottom: 1rem;
}

.problem-card h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.75rem 0;
}

.problem-card p {
  font-size: 0.95rem;
  color: #6b7280;
  line-height: 1.6;
  margin: 0;
}

/* フロー */
.solution-flow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.flow-item {
  flex: 1;
  min-width: 150px;
  text-align: center;
}

.flow-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
}

.flow-icon .mdi {
  font-size: 2.5rem;
  color: white;
}

.flow-item h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
}

.flow-item p {
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.5;
  margin: 0;
}

.flow-arrow {
  color: #9ca3af;
  font-size: 2rem;
}

@media (max-width: 768px) {
  .flow-arrow {
    display: none;
  }
}

/* ワークフロー */
.workflow {
  max-width: 600px;
  margin: 0 auto;
}

.workflow-step {
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
}

.step-number {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  flex-shrink: 0;
}

.step-content {
  flex: 1;
}

.step-content h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.step-content p {
  font-size: 0.95rem;
  color: #6b7280;
  line-height: 1.6;
  margin: 0 0 1rem 0;
}

.step-action {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.demo-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.demo-button.primary {
  background: #3b82f6;
  color: white;
}

.demo-button.primary:hover {
  background: #2563eb;
}

.demo-button.success {
  background: #10b981;
  color: white;
}

.demo-button.success:hover {
  background: #059669;
}

.optional-text {
  font-size: 0.875rem;
  color: #9ca3af;
}

.workflow-arrow {
  text-align: center;
  color: #9ca3af;
  font-size: 2rem;
  margin: 1rem 0;
}

/* ダッシュボード */
.dashboard-demo {
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.dashboard-header {
  background: #f9fafb;
  padding: 1.5rem;
  border-bottom: 2px solid #e5e7eb;
}

.dashboard-header h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1rem 0;
}

.dashboard-stats {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.stat {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 600;
}

.stat.success {
  background: #d1fae5;
  color: #065f46;
}

.stat.warning {
  background: #fef3c7;
  color: #92400e;
}

.stat.danger {
  background: #fee2e2;
  color: #991b1b;
}

.status-table {
  width: 100%;
  border-collapse: collapse;
}

.status-table th,
.status-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.status-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
}

.status-table td {
  color: #6b7280;
  font-size: 0.875rem;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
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

.status-badge.danger {
  background: #fee2e2;
  color: #991b1b;
}

/* リマインダータイムライン */
.reminder-timeline {
  max-width: 600px;
  margin: 0 auto;
}

.timeline-item {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

.timeline-icon {
  width: 56px;
  height: 56px;
  background: #3b82f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.timeline-icon .mdi {
  font-size: 1.75rem;
  color: white;
}

.timeline-icon.warning {
  background: #f59e0b;
}

.timeline-icon.danger {
  background: #ef4444;
}

.timeline-content h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
}

.timeline-content p {
  font-size: 0.95rem;
  color: #6b7280;
  margin: 0;
}

/* フェーズカード */
.phases {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.phase-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.phase-header {
  padding: 1.5rem;
  color: white;
  text-align: center;
}

.phase-header.phase-1 {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.phase-header.phase-2 {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
}

.phase-header.phase-3 {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
}

.phase-header h3 {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 0.25rem 0;
}

.phase-header p {
  font-size: 0.95rem;
  opacity: 0.9;
  margin: 0;
}

.feature-list {
  list-style: none;
  padding: 1.5rem;
  margin: 0;
}

.feature-list li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  font-size: 0.95rem;
  color: #374151;
}

.feature-list .mdi {
  font-size: 1.25rem;
}

.feature-list .success {
  color: #10b981;
}

/* メリット */
.benefits {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.benefit-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.benefit-icon {
  font-size: 3rem;
  color: #10b981;
  display: block;
  margin-bottom: 1rem;
}

.benefit-card h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
}

.benefit-card p {
  font-size: 0.95rem;
  color: #6b7280;
  line-height: 1.6;
  margin: 0;
}

/* 技術説明セクション */
.tech-explanation {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  margin-bottom: 2rem;
}

.tech-item {
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
}

.tech-icon {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tech-icon .mdi {
  font-size: 2rem;
  color: white;
}

.tech-content {
  flex: 1;
}

.tech-content h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.75rem 0;
}

.tech-content > p {
  font-size: 1rem;
  color: #374151;
  line-height: 1.7;
  margin: 0 0 1rem 0;
}

.tech-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.95rem;
  color: #4b5563;
}

.detail-item .mdi {
  font-size: 1.25rem;
}

.detail-item .success {
  color: #10b981;
}

.detail-item .warning {
  color: #f59e0b;
}

/* 通知フロー図 */
.notification-flow-diagram {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 2px solid #e5e7eb;
}

.diagram-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1.5rem 0;
  text-align: center;
}

.diagram {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.diagram-step {
  flex: 1;
  min-width: 150px;
  text-align: center;
}

.diagram-icon {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.75rem;
}

.diagram-icon .mdi {
  font-size: 2rem;
  color: white;
}

.diagram-step p {
  font-size: 0.95rem;
  color: #374151;
  font-weight: 500;
  margin: 0;
}

.diagram-arrow {
  color: #9ca3af;
  font-size: 2rem;
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .diagram-arrow {
    display: none;
  }
  
  .diagram {
    flex-direction: column;
  }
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
  
  .solution-flow {
    flex-direction: column;
  }
  
  .phases {
    grid-template-columns: 1fr;
  }
  
  .tech-item {
    flex-direction: column;
    text-align: center;
  }
  
  .tech-icon {
    margin: 0 auto;
  }
}
</style>

