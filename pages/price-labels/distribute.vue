<template>
  <div class="distribute-page">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-content">
        <h1 class="header-title">
          <span class="mdi mdi-send"></span> 店舗配信
        </h1>
        <div class="header-actions">
          <NuxtLink to="/price-labels" class="header-button secondary">
            <span class="mdi mdi-arrow-left"></span>
            値札作成に戻る
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- メインコンテンツ -->
    <div class="main-content">
      <div v-if="loading" class="loading">
        <span class="mdi mdi-loading mdi-spin"></span>
        読み込み中...
      </div>

      <div v-else-if="error" class="error-box">
        <span class="mdi mdi-alert-circle"></span>
        {{ error }}
      </div>

      <div v-else class="content-container">
        <!-- 店舗選択エリア -->
        <div class="stores-section">
          <div class="section-header">
            <h2 class="section-title">
              <span class="mdi mdi-store"></span>
              配信先店舗を選択 ({{ selectedStores.length }}/{{ stores.length }}件)
            </h2>
            <div class="selection-controls">
              <button class="control-button" @click="selectAll">
                <span class="mdi mdi-checkbox-multiple-marked"></span>
                全選択
              </button>
              <button class="control-button" @click="deselectAll">
                <span class="mdi mdi-checkbox-multiple-blank-outline"></span>
                全解除
              </button>
            </div>
          </div>

          <div class="stores-grid">
            <div
              v-for="store in sortedStores"
              :key="store.id"
              class="store-card"
              :class="{ selected: isSelected(store.id) }"
              @click="toggleStore(store.id)"
            >
              <div class="store-checkbox">
                <span
                  class="mdi"
                  :class="isSelected(store.id) ? 'mdi-checkbox-marked' : 'mdi-checkbox-blank-outline'"
                ></span>
              </div>
              <div class="store-info">
                <h3 class="store-name">{{ store.name }}</h3>
                <p class="store-code">店舗コード: {{ store.code }}</p>
                <p v-if="store.address" class="store-address">{{ store.address }}</p>
              </div>
            </div>

            <div v-if="stores.length === 0" class="empty-state">
              <span class="mdi mdi-store-off"></span>
              <p>店舗が登録されていません</p>
            </div>
          </div>
        </div>

        <!-- 配信情報入力エリア -->
        <div class="distribution-form">
          <h3 class="form-title">
            <span class="mdi mdi-calendar-clock"></span>
            配信情報
          </h3>

          <div class="form-group">
            <label for="deadline">値札張替えタイミング <span class="required">*</span></label>
            <input
              id="deadline"
              v-model="deadline"
              type="date"
              class="form-input"
              required
            />
            <p class="form-hint">上記日付までに張替えてください</p>
          </div>

          <div class="form-group">
            <label for="message">メッセージ（任意）</label>
            <textarea
              id="message"
              v-model="message"
              class="form-textarea"
              rows="4"
              placeholder="配信に関する補足事項があれば入力してください"
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- 送信ボタン（右下固定） -->
    <div v-if="!loading && !error" class="submit-button-container">
      <button
        class="submit-button"
        :disabled="!canSubmit"
        @click="handleSubmit"
      >
        <span class="mdi mdi-send"></span>
        配信する ({{ selectedStores.length }}店舗)
      </button>
    </div>

    <!-- トースト通知 -->
    <Toast />
  </div>
</template>

<script setup lang="ts">
import type { Store } from '~/types/auth'

definePageMeta({
  middleware: ['auth']
})

// Composables
const toast = useToast()
const router = useRouter()
const { cart } = useCart()

// State
const stores = ref<Store[]>([])
const selectedStores = ref<string[]>([])
const deadline = ref('')
const message = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

// 店舗コード順でソート
const sortedStores = computed(() => {
  return [...stores.value].sort((a, b) => a.code.localeCompare(b.code))
})

// 送信可能かチェック
const canSubmit = computed(() => {
  return selectedStores.value.length > 0 && deadline.value !== '' && cart.value.length > 0
})

// 店舗一覧を取得
const loadStores = async () => {
  loading.value = true
  error.value = null

  try {
    const { $firebase } = useNuxtApp()
    const { collection, getDocs } = await import('firebase/firestore')
    
    const collectionName = useFirestoreCollection('stores')
    const querySnapshot = await getDocs(collection($firebase.db, collectionName))
    
    const loadedStores: Store[] = []
    querySnapshot.forEach((doc) => {
      loadedStores.push(doc.data() as Store)
    })

    stores.value = loadedStores
  } catch (e: any) {
    error.value = e.message
    console.error('Failed to load stores:', e)
    toast.error('店舗の読み込みに失敗しました')
  } finally {
    loading.value = false
  }
}

// 店舗が選択されているかチェック
const isSelected = (storeId: string): boolean => {
  return selectedStores.value.includes(storeId)
}

// 店舗の選択をトグル
const toggleStore = (storeId: string) => {
  const index = selectedStores.value.indexOf(storeId)
  if (index === -1) {
    selectedStores.value.push(storeId)
  } else {
    selectedStores.value.splice(index, 1)
  }
}

// 全選択
const selectAll = () => {
  selectedStores.value = stores.value.map(s => s.id)
  toast.success('すべての店舗を選択しました')
}

// 全解除
const deselectAll = () => {
  selectedStores.value = []
  toast.success('選択を解除しました')
}

// 配信処理
const handleSubmit = async () => {
  if (!canSubmit.value) {
    toast.warning('配信先店舗と張替えタイミングを入力してください')
    return
  }

  if (!confirm(`${selectedStores.value.length}店舗に配信しますか？`)) {
    return
  }

  try {
    const { $firebase } = useNuxtApp()
    const { collection, addDoc } = await import('firebase/firestore')
    
    const collectionName = useFirestoreCollection('price_label_distributions')
    
    // 配信データを作成
    const distributionData = {
      storeIds: selectedStores.value,
      deadline: deadline.value,
      message: message.value,
      products: cart.value.map(item => ({
        id: item.id,
        barcode: item.barcode,
        name: item.displayName || item.name,
        name2: item.displayName2 || item.name2,
        salesPrice: item.displayPrice || item.salesPrice,
        unitName: item.unitName
      })),
      createdAt: new Date().toISOString(),
      status: 'pending'
    }
    
    await addDoc(collection($firebase.db, collectionName), distributionData)
    
    toast.success('配信が完了しました')
    
    // 値札作成画面に戻る
    setTimeout(() => {
      router.push('/price-labels')
    }, 1500)
  } catch (e: any) {
    console.error('Failed to distribute:', e)
    toast.error(`配信に失敗しました: ${e.message}`)
  }
}

// 初期化
onMounted(async () => {
  // カートが空の場合は値札作成画面に戻る
  if (cart.value.length === 0) {
    toast.warning('カートに商品が入っていません')
    router.push('/price-labels')
    return
  }
  
  await loadStores()
})
</script>

<style scoped>
.distribute-page {
  min-height: 100vh;
  background-color: #f9fafb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* ヘッダー */
.header {
  background-color: white;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
  z-index: 100;
}

.header-content {
  padding: 1.5rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: 1.75rem;
  font-weight: bold;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-title .mdi {
  color: #3b82f6;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.header-button {
  padding: 0.75rem 1.25rem;
  background-color: #3b82f6;
  color: white;
  border-radius: 0.5rem;
  font-weight: 600;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s;
}

.header-button:hover {
  background-color: #2563eb;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.header-button.secondary {
  background-color: #6b7280;
}

.header-button.secondary:hover {
  background-color: #4b5563;
}

/* メインコンテンツ */
.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
}

.loading,
.error-box {
  padding: 2rem;
  text-align: center;
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  color: #6b7280;
}

.loading .mdi-spin {
  font-size: 2rem;
}

.error-box {
  background-color: #fee2e2;
  border: 1px solid #ef4444;
  color: #991b1b;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.content-container {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding-bottom: 6rem; /* 送信ボタンのスペース */
}

/* 店舗選択エリア */
.stores-section {
  background-color: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.section-title .mdi {
  color: #3b82f6;
}

.selection-controls {
  display: flex;
  gap: 0.5rem;
}

.control-button {
  padding: 0.5rem 1rem;
  background-color: #e5e7eb;
  color: #374151;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.control-button:hover {
  background-color: #d1d5db;
}

.stores-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1rem;
}

.store-card {
  background-color: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.store-card:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.store-card.selected {
  background-color: #eff6ff;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.store-checkbox {
  flex-shrink: 0;
  font-size: 1.5rem;
  color: #6b7280;
}

.store-card.selected .store-checkbox {
  color: #3b82f6;
}

.store-info {
  flex: 1;
  min-width: 0;
}

.store-name {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.store-code {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.store-address {
  font-size: 0.75rem;
  color: #9ca3af;
}

.empty-state {
  grid-column: 1 / -1;
  padding: 3rem 2rem;
  text-align: center;
  color: #9ca3af;
}

.empty-state .mdi {
  font-size: 3rem;
  margin-bottom: 1rem;
}

/* 配信情報入力エリア */
.distribution-form {
  background-color: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.form-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.form-title .mdi {
  color: #3b82f6;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #374151;
}

.required {
  color: #dc2626;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

.form-hint {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
}

/* 送信ボタン（右下固定） */
.submit-button-container {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 50;
}

.submit-button {
  padding: 1rem 2rem;
  background-color: #10b981;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1.125rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.submit-button:hover:not(:disabled) {
  background-color: #059669;
  transform: translateY(-2px);
  box-shadow: 0 8px 12px -2px rgba(0, 0, 0, 0.15);
}

.submit-button:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
  transform: none;
}

.submit-button .mdi {
  font-size: 1.5rem;
}

/* レスポンシブ */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }

  .header-title {
    font-size: 1.5rem;
  }

  .main-content {
    padding: 1rem;
  }

  .section-header {
    flex-direction: column;
    align-items: stretch;
  }

  .selection-controls {
    justify-content: stretch;
  }

  .control-button {
    flex: 1;
    justify-content: center;
  }

  .stores-grid {
    grid-template-columns: 1fr;
  }

  .submit-button-container {
    bottom: 1rem;
    right: 1rem;
    left: 1rem;
  }

  .submit-button {
    width: 100%;
    justify-content: center;
  }
}
</style>

