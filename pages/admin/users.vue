<template>
  <div class="admin-users-page">
    <div class="page-header">
      <h1 class="page-title">
        <span class="mdi mdi-account-group"></span>
        ユーザー管理
      </h1>
    </div>

    <div class="main-content">
      <div class="page-actions">
      <button class="btn btn-primary" @click="showCreateModal = true">
        <span class="mdi mdi-plus"></span>
        新規ユーザー作成
      </button>
      <button class="btn btn-secondary" @click="loadUsers">
        <span class="mdi mdi-refresh"></span>
        更新
      </button>
    </div>

    <!-- フィルター -->
    <div class="filters">
      <div class="filter-group">
        <label>役割でフィルター</label>
        <select v-model="filterRole" class="filter-select">
          <option value="">すべて</option>
          <option value="su">{{ ROLE_LABELS.su }}</option>
          <option value="manager">{{ ROLE_LABELS.manager }}</option>
          <option value="staff">{{ ROLE_LABELS.staff }}</option>
        </select>
      </div>

      <div class="filter-group">
        <label>店舗でフィルター</label>
        <select v-model="filterStoreId" class="filter-select">
          <option value="">すべて</option>
          <option v-for="store in stores" :key="store.id" :value="store.id">
            {{ store.name }}
          </option>
        </select>
      </div>

      <div class="filter-info">
        <span class="mdi mdi-account-multiple"></span>
        {{ filteredUsers.length }} 件表示
      </div>
    </div>

    <div v-if="loading" class="loading">
      <span class="mdi mdi-loading mdi-spin"></span>
      読み込み中...
    </div>

    <div v-else-if="error" class="error-box">
      <span class="mdi mdi-alert-circle"></span>
      {{ error }}
    </div>

    <div v-else class="users-table-container">
      <table class="users-table">
        <thead>
          <tr>
            <th>表示名</th>
            <th>メールアドレス</th>
            <th>役割</th>
            <th>店舗</th>
            <th>作成日</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUsers" :key="user.uid">
            <td>{{ user.displayName }}</td>
            <td>{{ user.email }}</td>
            <td>
              <span class="role-badge" :class="`role-${user.role}`">
                {{ ROLE_LABELS[user.role] }}
              </span>
            </td>
            <td>{{ getStoreName(user.storeId) }}</td>
            <td>{{ formatDate(user.createdAt) }}</td>
            <td class="actions">
              <button class="btn-icon" @click="editUser(user)" title="編集">
                <span class="mdi mdi-pencil"></span>
              </button>
              <button 
                class="btn-icon btn-danger" 
                @click="confirmDeleteUser(user)"
                title="削除"
                :disabled="user.uid === currentUser?.uid"
              >
                <span class="mdi mdi-delete"></span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="filteredUsers.length === 0" class="empty-state">
        <span class="mdi mdi-account-off"></span>
        <p>ユーザーが登録されていません</p>
      </div>
    </div>

    <!-- 作成・編集モーダル -->
    <div v-if="showCreateModal || showEditModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ showEditModal ? 'ユーザー編集' : '新規ユーザー作成' }}</h2>
          <button class="btn-close" @click="closeModal">
            <span class="mdi mdi-close"></span>
          </button>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <label>表示名 <span class="required">*</span></label>
            <input 
              v-model="formData.displayName"
              type="text"
              class="form-input"
              placeholder="山田 太郎"
            />
          </div>

          <div class="form-group">
            <label>メールアドレス <span class="required">*</span></label>
            <input 
              v-model="formData.email"
              type="email"
              class="form-input"
              placeholder="taro@example.com"
              :disabled="showEditModal"
            />
          </div>

          <div v-if="!showEditModal" class="form-group">
            <label>パスワード <span class="required">*</span></label>
            <input 
              v-model="formData.password"
              type="password"
              class="form-input"
              placeholder="8文字以上"
            />
          </div>

          <div class="form-group">
            <label>役割 <span class="required">*</span></label>
            <select v-model="formData.role" class="form-select">
              <option value="">選択してください</option>
              <option v-if="isSysAdmin" value="su">{{ ROLE_LABELS.su }}</option>
              <option value="manager">{{ ROLE_LABELS.manager }}</option>
              <option value="staff">{{ ROLE_LABELS.staff }}</option>
            </select>
            <p class="form-hint">
              {{ formData.role ? ROLE_DESCRIPTIONS[formData.role] : '' }}
            </p>
          </div>

          <div class="form-group">
            <label>所属店舗</label>
            <select v-model="formData.storeId" class="form-select">
              <option value="">なし</option>
              <option v-for="store in stores" :key="store.id" :value="store.id">
                {{ store.name }}
              </option>
            </select>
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
            @click="saveUser"
            :disabled="modalLoading"
          >
            <span v-if="modalLoading" class="mdi mdi-loading mdi-spin"></span>
            {{ showEditModal ? '更新' : '作成' }}
          </button>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { User, UserRole, Store } from '~/types/auth'
import { ROLE_LABELS, ROLE_DESCRIPTIONS } from '~/types/auth'

definePageMeta({
  middleware: ['auth']
})

const { userProfile: currentUser, isSysAdmin, isAdmin } = useAuth()
const toast = useToast()
const router = useRouter()

// 管理者権限チェック（userProfileが読み込まれるまで待つ）
watchEffect(() => {
  // userProfileが読み込まれた後にチェック
  if (currentUser.value !== null) {
    console.log('🔍 [DEBUG admin/users] currentUser:', currentUser.value)
    console.log('🔍 [DEBUG admin/users] isAdmin:', isAdmin.value)
    
    if (!isAdmin.value) {
      console.error('❌ 権限チェック失敗: isAdmin =', isAdmin.value, ', role =', currentUser.value?.role)
      toast.error('この画面にアクセスする権限がありません')
      router.push('/')
    }
  }
})

const users = ref<User[]>([])
const stores = ref<Store[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const showCreateModal = ref(false)
const showEditModal = ref(false)
const modalLoading = ref(false)
const modalError = ref<string | null>(null)

// フィルター
const filterRole = ref<string>('')
const filterStoreId = ref<string>('')

const formData = ref({
  uid: '',
  displayName: '',
  email: '',
  password: '',
  role: '' as UserRole | '',
  storeId: ''
})

// ユーザーをフィルター
const filteredUsers = computed(() => {
  let result = users.value.filter(u => u.role !== 'sysadmin')
  
  // 役割でフィルター
  if (filterRole.value) {
    result = result.filter(u => u.role === filterRole.value)
  }
  
  // 店舗でフィルター
  if (filterStoreId.value) {
    result = result.filter(u => u.storeId === filterStoreId.value)
  }
  
  return result
})

// ユーザー一覧を取得
const loadUsers = async () => {
  loading.value = true
  error.value = null

  try {
    const { $firebase } = useNuxtApp()
    const { collection, getDocs } = await import('firebase/firestore')
    
    const collectionName = useFirestoreCollection('users')
    const querySnapshot = await getDocs(collection($firebase.db, collectionName))
    
    const loadedUsers: User[] = []
    querySnapshot.forEach((doc) => {
      loadedUsers.push(doc.data() as User)
    })

    users.value = loadedUsers
  } catch (e: any) {
    error.value = e.message
    console.error('Failed to load users:', e)
  } finally {
    loading.value = false
  }
}

// 店舗一覧を取得
const loadStores = async () => {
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
    console.error('Failed to load stores:', e)
  }
}

// 店舗名を取得
const getStoreName = (storeId?: string): string => {
  if (!storeId) return '-'
  const store = stores.value.find(s => s.id === storeId)
  return store?.name || storeId
}

// 日付フォーマット
const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr)
  return date.toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// ユーザー編集
const editUser = (user: User) => {
  formData.value = {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    password: '',
    role: user.role,
    storeId: user.storeId || ''
  }
  showEditModal.value = true
}

// ユーザー削除確認
const confirmDeleteUser = async (user: User) => {
  const confirm = useConfirm()
  const result = await confirm.show(
    `ユーザー「${user.displayName}」を削除しますか？`,
    'この操作は取り消せません。'
  )
  
  if (result) {
    await deleteUser(user)
  }
}

// ユーザー削除
const deleteUser = async (user: User) => {
  try {
    const { $firebase } = useNuxtApp()
    const { doc, deleteDoc } = await import('firebase/firestore')
    
    const collectionName = useFirestoreCollection('users')
    await deleteDoc(doc($firebase.db, collectionName, user.uid))
    
    toast.success('ユーザーを削除しました')
    await loadUsers()
  } catch (e: any) {
    toast.error(`削除に失敗しました: ${e.message}`)
  }
}

// モーダルを閉じる
const closeModal = () => {
  console.log('🔍 [DEBUG] closeModal called')
  console.trace('closeModal stack trace')
  showCreateModal.value = false
  showEditModal.value = false
  modalError.value = null
  formData.value = {
    uid: '',
    displayName: '',
    email: '',
    password: '',
    role: '',
    storeId: ''
  }
}

// ユーザー保存
const saveUser = async () => {
  modalLoading.value = true
  modalError.value = null

  try {
    // バリデーション
    if (!formData.value.displayName || !formData.value.email || !formData.value.role) {
      modalError.value = '必須項目を入力してください'
      modalLoading.value = false
      return
    }

    if (!showEditModal.value && !formData.value.password) {
      modalError.value = 'パスワードを入力してください'
      modalLoading.value = false
      return
    }

    const { $firebase } = useNuxtApp()
    const { doc, setDoc } = await import('firebase/firestore')
    
    if (showEditModal.value) {
      // 更新
      const collectionName = useFirestoreCollection('users')
      await setDoc(doc($firebase.db, collectionName, formData.value.uid), {
        uid: formData.value.uid,
        displayName: formData.value.displayName,
        email: formData.value.email,
        role: formData.value.role,
        storeId: formData.value.storeId || null,
        updatedAt: new Date().toISOString()
      }, { merge: true })
      
      toast.success('ユーザー情報を更新しました')
    } else {
      // 新規作成（Firebase Authenticationでユーザーを作成する必要がある）
      modalError.value = 'ユーザー作成機能は未実装です。Firebase Authenticationで手動作成してください。'
      modalLoading.value = false
      return
    }

    closeModal()
    await loadUsers()
  } catch (e: any) {
    modalError.value = e.message
  } finally {
    modalLoading.value = false
  }
}

// 初期化
onMounted(async () => {
  await Promise.all([
    loadUsers(),
    loadStores()
  ])
})
</script>

<style scoped>
.admin-users-page {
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
  margin-bottom: 1.5rem;
}

.filters {
  display: flex;
  gap: 1.5rem;
  align-items: end;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.filter-group {
  flex: 1;
  max-width: 300px;
}

.filter-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #374151;
  font-size: 0.875rem;
}

.filter-select {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  background-color: white;
}

.filter-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.filter-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: #f3f4f6;
  border-radius: 0.5rem;
  font-weight: 600;
  color: #374151;
  white-space: nowrap;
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

.btn-primary:hover {
  background-color: #2563eb;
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

.users-table-container {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table thead {
  background-color: #f3f4f6;
}

.users-table th,
.users-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.users-table th {
  font-weight: 600;
  color: #374151;
}

.role-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
}

.role-sysadmin {
  background-color: #fee2e2;
  color: #991b1b;
}

.role-su {
  background-color: #dbeafe;
  color: #1e40af;
}

.role-manager {
  background-color: #d1fae5;
  color: #065f46;
}

.role-staff {
  background-color: #f3e8ff;
  color: #6b21a8;
}

.actions {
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

.btn-icon:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.empty-state {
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

.form-input,
.form-select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 1rem;
}

.form-input:focus,
.form-select:focus {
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

