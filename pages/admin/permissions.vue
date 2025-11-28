<template>
  <div class="admin-permissions-page">
    <div class="page-header">
      <h1 class="page-title">
        <span class="mdi mdi-shield-lock"></span>
        画面権限マトリクス設定
      </h1>
    </div>

    <div class="main-content">
      <div class="page-actions">
      <button class="btn btn-secondary" @click="loadData">
        <span class="mdi mdi-refresh"></span>
        更新
      </button>
      <button class="btn btn-primary" @click="saveAllPermissions" :disabled="saving">
        <span v-if="saving" class="mdi mdi-loading mdi-spin"></span>
        <span v-else class="mdi mdi-content-save"></span>
        すべて保存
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

    <div v-else class="permissions-container">
      <!-- 権限マトリクステーブル -->
      <div class="table-wrapper">
        <table class="permissions-table">
          <thead>
            <tr>
              <th class="screen-column">画面名</th>
              <th class="public-column">一般公開</th>
              <th class="role-column" v-for="role in roles" :key="role">
                {{ ROLE_LABELS[role] }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="screen in screensByCategory" :key="screen.id" :class="{ 'category-separator': screen.isCategory }">
              <template v-if="screen.isCategory">
                <td colspan="6" class="category-header">
                  <strong>{{ screen.category }}</strong>
                </td>
              </template>
              <template v-else>
                <td class="screen-info">
                  <div class="screen-name">{{ screen.name }}</div>
                  <div class="screen-path">{{ screen.path }}</div>
                  <div v-if="screen.description" class="screen-description">
                    {{ screen.description }}
                  </div>
                </td>
                <td class="public-cell">
                  <label class="checkbox-label">
                    <input 
                      type="checkbox"
                      v-model="permissionsData[screen.id].isPublic"
                      @change="onPermissionChange(screen.id)"
                    />
                    <span class="checkbox-text">{{ permissionsData[screen.id].isPublic ? '公開' : '非公開' }}</span>
                  </label>
                </td>
                <td v-for="role in roles" :key="role" class="permission-cell">
                  <select 
                    v-model="permissionsData[screen.id][role]"
                    class="permission-select"
                    :class="`level-${permissionsData[screen.id][role]}`"
                    @change="onPermissionChange(screen.id)"
                  >
                    <option value="edit">編集</option>
                    <option value="view">参照</option>
                    <option value="none">不可</option>
                  </select>
                </td>
              </template>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 凡例 -->
      <div class="legend">
        <h3>権限レベルの説明</h3>
        <div class="legend-items">
          <div class="legend-item">
            <span class="legend-badge level-edit">編集</span>
            <span>参照・編集が可能</span>
          </div>
          <div class="legend-item">
            <span class="legend-badge level-view">参照</span>
            <span>参照のみ可能</span>
          </div>
          <div class="legend-item">
            <span class="legend-badge level-none">不可</span>
            <span>アクセス不可</span>
          </div>
        </div>
        <div class="legend-note">
          <p><strong>一般公開:</strong> ログインなしでもアクセス可能（役割がある場合はその権限が適用）</p>
          <p><strong>非公開:</strong> ログインが必須で、各役割に応じた権限が適用</p>
        </div>
      </div>

      <!-- 変更履歴 -->
      <div v-if="hasChanges" class="changes-notice">
        <span class="mdi mdi-alert"></span>
        未保存の変更があります。「すべて保存」ボタンで保存してください。
      </div>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Screen, ScreenPermission, PermissionLevel, UserRole } from '~/types/auth'
import { ROLE_LABELS } from '~/types/auth'

definePageMeta({
  middleware: ['auth']
})

const { userProfile: currentUser, isAdmin } = useAuth()
const toast = useToast()
const router = useRouter()

// 管理者権限チェック（userProfileが読み込まれるまで待つ）
watchEffect(() => {
  if (currentUser.value !== null && !isAdmin.value) {
    toast.error('この画面にアクセスする権限がありません')
    router.push('/')
  }
})

const roles: UserRole[] = ['sysadmin', 'su', 'manager', 'staff']

const screens = ref<Screen[]>([])
const permissionsData = ref<Record<string, ScreenPermission>>({})
const originalData = ref<Record<string, ScreenPermission>>({})

const loading = ref(false)
const saving = ref(false)
const error = ref<string | null>(null)

// カテゴリー別に画面を整理
const screensByCategory = computed(() => {
  const grouped: any[] = []
  const categories = new Map<string, Screen[]>()
  
  // カテゴリーごとにグループ化
  screens.value.forEach(screen => {
    const category = screen.category || 'その他'
    if (!categories.has(category)) {
      categories.set(category, [])
    }
    categories.get(category)!.push(screen)
  })
  
  // カテゴリーヘッダーと画面を交互に追加
  categories.forEach((categoryScreens, category) => {
    grouped.push({ isCategory: true, category })
    categoryScreens.sort((a, b) => a.order - b.order).forEach(screen => {
      grouped.push(screen)
    })
  })
  
  return grouped
})

// 変更があるかチェック
const hasChanges = computed(() => {
  return JSON.stringify(permissionsData.value) !== JSON.stringify(originalData.value)
})

// 画面とPermissionを取得
const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const { $firebase } = useNuxtApp()
    const { collection, getDocs } = await import('firebase/firestore')
    
    // 画面マスターを取得
    const screensCollectionName = useFirestoreCollection('screens')
    const screensSnapshot = await getDocs(collection($firebase.db, screensCollectionName))
    const loadedScreens: Screen[] = []
    screensSnapshot.forEach((doc) => {
      loadedScreens.push(doc.data() as Screen)
    })
    screens.value = loadedScreens
    
    // 権限設定を取得
    const permissionsCollectionName = useFirestoreCollection('screenPermissions')
    const permissionsSnapshot = await getDocs(collection($firebase.db, permissionsCollectionName))
    const loadedPermissions: Record<string, ScreenPermission> = {}
    
    permissionsSnapshot.forEach((doc) => {
      loadedPermissions[doc.id] = doc.data() as ScreenPermission
    })
    
    // 画面にデフォルト権限を設定
    loadedScreens.forEach(screen => {
      if (!loadedPermissions[screen.id]) {
        loadedPermissions[screen.id] = {
          screenId: screen.id,
          isPublic: false,
          sysadmin: 'edit',
          su: 'edit',
          manager: 'none',
          staff: 'none',
          updatedAt: new Date().toISOString()
        }
      }
    })
    
    permissionsData.value = JSON.parse(JSON.stringify(loadedPermissions))
    originalData.value = JSON.parse(JSON.stringify(loadedPermissions))
    
  } catch (e: any) {
    error.value = e.message
    console.error('Failed to load data:', e)
  } finally {
    loading.value = false
  }
}

// 権限変更時
const onPermissionChange = (screenId: string) => {
  // 変更フラグを立てる（自動的にhasChangesがtrueになる）
}

// すべての権限を保存
const saveAllPermissions = async () => {
  saving.value = true

  try {
    const { $firebase } = useNuxtApp()
    const { doc, setDoc } = await import('firebase/firestore')
    
    const collectionName = useFirestoreCollection('screenPermissions')
    
    // 変更があったものだけ保存
    const savePromises = Object.entries(permissionsData.value).map(([screenId, permission]) => {
      const docRef = doc($firebase.db, collectionName, screenId)
      return setDoc(docRef, {
        ...permission,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser.value?.uid
      })
    })
    
    await Promise.all(savePromises)
    
    // 保存後、originalDataを更新
    originalData.value = JSON.parse(JSON.stringify(permissionsData.value))
    
    toast.success('権限設定を保存しました')
  } catch (e: any) {
    toast.error(`保存に失敗しました: ${e.message}`)
    console.error('Failed to save permissions:', e)
  } finally {
    saving.value = false
  }
}

// 初期化
onMounted(async () => {
  await loadData()
})

// ページ離脱時の警告
onBeforeRouteLeave((to, from, next) => {
  if (hasChanges.value) {
    const answer = window.confirm('未保存の変更があります。このページを離れますか？')
    if (answer) {
      next()
    } else {
      next(false)
    }
  } else {
    next()
  }
})
</script>

<style scoped>
.admin-permissions-page {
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
  max-width: 1400px;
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

.permissions-container {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-wrapper {
  overflow-x: auto;
}

.permissions-table {
  width: 100%;
  border-collapse: collapse;
}

.permissions-table thead {
  background-color: #f3f4f6;
  position: sticky;
  top: 0;
  z-index: 10;
}

.permissions-table th,
.permissions-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.permissions-table th {
  font-weight: 600;
  color: #374151;
}

.screen-column {
  width: 30%;
  min-width: 200px;
}

.public-column {
  width: 10%;
  min-width: 100px;
}

.role-column {
  width: 15%;
  min-width: 120px;
}

.category-header {
  background-color: #f9fafb;
  font-size: 1.1rem;
  color: #1f2937;
  padding: 0.75rem 1rem !important;
}

.category-separator {
  border-top: 2px solid #d1d5db;
}

.screen-info {
  vertical-align: top;
}

.screen-name {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.screen-path {
  font-size: 0.875rem;
  color: #6b7280;
  font-family: monospace;
  margin-bottom: 0.25rem;
}

.screen-description {
  font-size: 0.875rem;
  color: #9ca3af;
}

.public-cell {
  vertical-align: middle;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: 1.25rem;
  height: 1.25rem;
  cursor: pointer;
}

.checkbox-text {
  font-weight: 600;
}

.permission-cell {
  vertical-align: middle;
}

.permission-select {
  width: 100%;
  padding: 0.5rem;
  border: 2px solid #d1d5db;
  border-radius: 0.375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.permission-select:focus {
  outline: none;
  border-color: #3b82f6;
}

.permission-select.level-edit {
  background-color: #dbeafe;
  color: #1e40af;
  border-color: #93c5fd;
}

.permission-select.level-view {
  background-color: #fef3c7;
  color: #92400e;
  border-color: #fde68a;
}

.permission-select.level-none {
  background-color: #fee2e2;
  color: #991b1b;
  border-color: #fecaca;
}

.legend {
  padding: 2rem;
  border-top: 1px solid #e5e7eb;
}

.legend h3 {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.legend-items {
  display: flex;
  gap: 2rem;
  margin-bottom: 1rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.legend-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
}

.legend-badge.level-edit {
  background-color: #dbeafe;
  color: #1e40af;
}

.legend-badge.level-view {
  background-color: #fef3c7;
  color: #92400e;
}

.legend-badge.level-none {
  background-color: #fee2e2;
  color: #991b1b;
}

.legend-note {
  margin-top: 1rem;
  padding: 1rem;
  background-color: #f9fafb;
  border-radius: 0.375rem;
}

.legend-note p {
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  color: #4b5563;
}

.legend-note p:last-child {
  margin-bottom: 0;
}

.changes-notice {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  margin: 1rem;
  background-color: #fef3c7;
  border: 1px solid #fbbf24;
  border-radius: 0.5rem;
  color: #92400e;
  font-weight: 600;
}
</style>

