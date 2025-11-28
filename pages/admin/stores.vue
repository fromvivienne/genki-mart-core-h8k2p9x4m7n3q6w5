<template>
  <div class="admin-stores-page">
    <div class="page-header">
      <h1 class="page-title">
        <span class="mdi mdi-store"></span>
        店舗マスター管理
      </h1>
    </div>

    <div class="main-content">
      <div class="page-actions">
      <button class="btn btn-primary" @click="showCreateModal = true">
        <span class="mdi mdi-plus"></span>
        新規店舗登録
      </button>
      <button class="btn btn-secondary" @click="loadStores">
        <span class="mdi mdi-refresh"></span>
        更新
      </button>
    </div>

    <div v-if="loading" class="loading">
      <span class="mdi mdi-loading mdi-spin"></span>
      読み込み中...
    </div>

    <div v-else-if="error" class="error-box">
      <span class="mdi mdi-alert-circle"></span>
      {{ error }}
    </div>

    <div v-else class="stores-grid">
      <div v-for="store in sortedStores" :key="store.id" class="store-card">
        <div class="store-header">
          <h3 class="store-name">{{ store.name }}</h3>
          <div class="store-actions">
            <button class="btn-icon" @click="editStore(store)" title="編集">
              <span class="mdi mdi-pencil"></span>
            </button>
            <button class="btn-icon btn-danger" @click="confirmDeleteStore(store)" title="削除">
              <span class="mdi mdi-delete"></span>
            </button>
          </div>
        </div>
        <div class="store-info">
          <div class="info-row">
            <span class="info-label">店舗コード:</span>
            <span class="info-value">{{ store.code }}</span>
          </div>
          <div v-if="store.address" class="info-row">
            <span class="info-label">住所:</span>
            <span class="info-value">{{ store.address }}</span>
          </div>
          <div v-if="store.phone" class="info-row">
            <span class="info-label">電話番号:</span>
            <span class="info-value">{{ store.phone }}</span>
          </div>
          <div v-if="store.openTime || store.closeTime" class="info-row">
            <span class="info-label">営業時間:</span>
            <span class="info-value">{{ store.openTime || '-' }} 〜 {{ store.closeTime || '-' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">登録日:</span>
            <span class="info-value">{{ formatDate(store.createdAt) }}</span>
          </div>
        </div>
      </div>

      <div v-if="stores.length === 0" class="empty-state">
        <span class="mdi mdi-store-off"></span>
        <p>店舗が登録されていません</p>
      </div>
    </div>

    <!-- 作成・編集モーダル -->
    <div v-if="showCreateModal || showEditModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ showEditModal ? '店舗情報編集' : '新規店舗登録' }}</h2>
          <button class="btn-close" @click="closeModal">
            <span class="mdi mdi-close"></span>
          </button>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <label>店舗名 <span class="required">*</span></label>
            <input 
              v-model="formData.name"
              type="text"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label>店舗コード <span class="required">*</span></label>
            <input 
              v-model="formData.code"
              type="text"
              class="form-input"
            />
            <p class="form-hint">英数字で入力してください</p>
          </div>

          <div class="form-group">
            <label>住所</label>
            <input 
              v-model="formData.address"
              type="text"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label>電話番号</label>
            <input 
              v-model="formData.phone"
              type="tel"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label>開店時間</label>
            <input 
              v-model="formData.openTime"
              type="text"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label>閉店時間</label>
            <input 
              v-model="formData.closeTime"
              type="text"
              class="form-input"
            />
          </div>

          <div v-if="modalError" class="error-box">
            <span class="mdi mdi-alert-circle"></span>
            {{ modalError }}
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeModal">
            キャンセル
          </button>
          <button 
            class="btn btn-primary" 
            @click="saveStore"
            :disabled="modalLoading"
          >
            <span v-if="modalLoading" class="mdi mdi-loading mdi-spin"></span>
            {{ showEditModal ? '更新' : '登録' }}
          </button>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Store } from '~/types/auth'

definePageMeta({
  middleware: ['auth']
})

const { userProfile, isAdmin } = useAuth()
const toast = useToast()
const router = useRouter()
const confirm = useConfirm()

// 管理者権限チェック（userProfileが読み込まれるまで待つ）
watchEffect(() => {
  if (userProfile.value !== null && !isAdmin.value) {
    toast.error('この画面にアクセスする権限がありません')
    router.push('/')
  }
})

const stores = ref<Store[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

// 店舗コード（A-Z順）でソート
const sortedStores = computed(() => {
  return [...stores.value].sort((a, b) => a.code.localeCompare(b.code))
})

const showCreateModal = ref(false)
const showEditModal = ref(false)
const modalLoading = ref(false)
const modalError = ref<string | null>(null)

const formData = ref({
  id: '',
  name: '',
  code: '',
  address: '',
  phone: '',
  openTime: '',
  closeTime: ''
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
  } finally {
    loading.value = false
  }
}

// 日付フォーマット
const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 店舗編集
const editStore = (store: Store) => {
  console.log('🔍 [DEBUG stores] editStore called:', store)
  formData.value = {
    id: store.id,
    name: store.name,
    code: store.code,
    address: store.address || '',
    phone: store.phone || '',
    openTime: (store as any).openTime || '',
    closeTime: (store as any).closeTime || ''
  }
  showEditModal.value = true
  console.log('🔍 [DEBUG stores] showEditModal set to true')
}

// 店舗削除確認
const confirmDeleteStore = async (store: Store) => {
  const result = await confirm.show(
    `店舗「${store.name}」を削除しますか？`,
    'この操作は取り消せません。'
  )
  
  if (result) {
    await deleteStore(store)
  }
}

// 店舗削除
const deleteStore = async (store: Store) => {
  try {
    const { $firebase } = useNuxtApp()
    const { doc, deleteDoc } = await import('firebase/firestore')
    
    const collectionName = useFirestoreCollection('stores')
    await deleteDoc(doc($firebase.db, collectionName, store.id))
    
    toast.success('店舗を削除しました')
    await loadStores()
  } catch (e: any) {
    toast.error(`削除に失敗しました: ${e.message}`)
  }
}

// モーダルを閉じる
const closeModal = () => {
  console.log('🔍 [DEBUG stores] closeModal called')
  console.trace('closeModal stack trace')
  showCreateModal.value = false
  showEditModal.value = false
  modalError.value = null
  formData.value = {
    id: '',
    name: '',
    code: '',
    address: '',
    phone: '',
    openTime: '',
    closeTime: ''
  }
}

// 店舗保存
const saveStore = async () => {
  modalLoading.value = true
  modalError.value = null

  try {
    // バリデーション
    if (!formData.value.name || !formData.value.code) {
      modalError.value = '店舗名と店舗コードは必須です'
      modalLoading.value = false
      return
    }

    const { $firebase } = useNuxtApp()
    const { doc, setDoc } = await import('firebase/firestore')
    
    const collectionName = useFirestoreCollection('stores')
    const storeId = showEditModal.value ? formData.value.id : formData.value.code.toLowerCase()
    
    const storeData: any = {
      id: storeId,
      name: formData.value.name,
      code: formData.value.code,
      address: formData.value.address || undefined,
      phone: formData.value.phone || undefined,
      openTime: formData.value.openTime || undefined,
      closeTime: formData.value.closeTime || undefined,
      createdAt: showEditModal.value ? stores.value.find(s => s.id === storeId)?.createdAt || new Date().toISOString() : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    await setDoc(doc($firebase.db, collectionName, storeId), storeData)
    
    toast.success(showEditModal.value ? '店舗情報を更新しました' : '店舗を登録しました')
    
    closeModal()
    await loadStores()
  } catch (e: any) {
    modalError.value = e.message
  } finally {
    modalLoading.value = false
  }
}

// 初期化
onMounted(async () => {
  await loadStores()
})
</script>

<style scoped>
.admin-stores-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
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
  margin-bottom: 0.5rem;
}

.page-description {
  text-align: center;
  color: #6b7280;
}

.main-content {
  flex: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 2rem;
}

.page-actions {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #2563eb;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #e5e7eb;
  color: #374151;
}

.btn-secondary:hover {
  background-color: #d1d5db;
}

.loading,
.error-box {
  padding: 2rem;
  text-align: center;
}

.error-box {
  background-color: #fee2e2;
  border: 1px solid #ef4444;
  border-radius: 0.5rem;
  color: #991b1b;
}

.stores-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.store-card {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  transition: box-shadow 0.2s;
}

.store-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.store-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e5e7eb;
}

.store-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.store-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-icon {
  padding: 0.5rem;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: 0.25rem;
  transition: background-color 0.2s;
}

.btn-icon:hover {
  background-color: #f3f4f6;
}

.btn-icon.btn-danger:hover {
  background-color: #fee2e2;
  color: #dc2626;
}

.store-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.info-row {
  display: flex;
  gap: 0.5rem;
}

.info-label {
  font-weight: 600;
  color: #6b7280;
  min-width: 90px;
}

.info-value {
  color: #1f2937;
}

.empty-state {
  grid-column: 1 / -1;
  padding: 4rem 2rem;
  text-align: center;
  color: #9ca3af;
}

.empty-state .mdi {
  font-size: 4rem;
  margin-bottom: 1rem;
}

/* モーダル */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
  font-size: 1.25rem;
  font-weight: 600;
}

.btn-close {
  padding: 0.5rem;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: 0.25rem;
  transition: background-color 0.2s;
}

.btn-close:hover {
  background-color: #f3f4f6;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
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

.form-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 1rem;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input:disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
}

.form-hint {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}
</style>

