<template>
  <div class="manage-page">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-content">
        <h1 class="header-title">
          <span class="mdi mdi-database"></span> CSV商品データ管理
        </h1>
        <div class="header-actions">
          <button class="logout-button" @click="handleLogout">
            <span class="mdi mdi-logout"></span>
            ログアウト
          </button>
          <NuxtLink to="/price-labels" class="header-button">
            <span class="mdi mdi-arrow-left"></span>
            戻る
          </NuxtLink>
          <NuxtLink to="/" class="header-button secondary">
            <span class="mdi mdi-home"></span>
            ホーム
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- メインコンテンツ -->
    <div class="main-content">
      <!-- アップロードセクション -->
      <div class="upload-section">
        <h2 class="section-title">
          <span class="mdi mdi-upload"></span>
          CSVファイルのアップロード
        </h2>

        <div class="current-data">
          <p><strong>現在の商品データ:</strong></p>
          <p>・登録商品数: {{ products.length }}件</p>
          <p v-if="products.length > 0">・最終更新: {{ lastUpdated }}</p>
        </div>

        <!-- テスト用：データ全削除ボタン（本運用前に削除） -->
        <button
          v-if="products.length > 0"
          class="delete-all-button"
          @click="handleDeleteAll"
        >
          <span class="mdi mdi-delete-forever"></span>
          全データ削除（テスト用）
        </button>

        <div
          class="dropzone"
          :class="{ 'drag-over': isDragOver }"
          @dragover.prevent="isDragOver = true"
          @dragleave.prevent="isDragOver = false"
          @drop.prevent="handleDrop"
        >
          <div class="dropzone-content">
            <span class="mdi mdi-file-upload dropzone-icon"></span>
            <p class="dropzone-text">ここにCSVファイルをドラッグ&ドロップ</p>
            <p class="dropzone-or">または</p>
            <input
              ref="fileInput"
              type="file"
              accept=".csv"
              style="display: none"
              @change="handleFileSelect"
            />
            <button class="select-button" @click="openFileDialog">
              ファイルを選択
            </button>
            <p v-if="selectedFile" class="selected-file">
              選択ファイル: {{ selectedFile.name }}
            </p>
          </div>
        </div>

        <div class="upload-info">
          <h3><span class="mdi mdi-alert"></span> 注意:</h3>
          <ul>
            <li>アップロードすると既存データが上書きされます</li>
            <li>対応形式: CSV (UTF-8)</li>
            <li>必須列: ITEM_BARCODE, ITEM_NAME, ITEM_NAME2, SALES_PRICE</li>
            <li>最大ファイルサイズ: 10MB</li>
          </ul>
        </div>

        <button
          v-if="selectedFile"
          class="upload-button"
          :disabled="uploading"
          @click="handleUpload"
        >
          <span v-if="uploading" class="mdi mdi-loading mdi-spin"></span>
          <span v-else class="mdi mdi-cloud-upload"></span>
          {{ uploading ? 'アップロード中...' : 'アップロード実行' }}
        </button>

        <div v-if="uploadProgress > 0 && uploadProgress < 100" class="progress-bar">
          <div class="progress-fill" :style="{ width: `${uploadProgress}%` }"></div>
          <span class="progress-text">{{ uploadProgress }}%</span>
        </div>
      </div>

      <!-- プレビューセクション -->
      <div class="preview-section">
        <h2 class="section-title">
          <span class="mdi mdi-table"></span>
          商品データプレビュー
        </h2>

        <div v-if="products.length === 0" class="empty-state">
          <span class="mdi mdi-database-off"></span>
          <p>商品データがまだ登録されていません</p>
        </div>

        <div v-else class="data-table">
          <table>
            <thead>
              <tr>
                <th>バーコード</th>
                <th>商品名</th>
                <th>ブランド</th>
                <th>カテゴリー</th>
                <th>価格</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="product in displayProducts" :key="product.id">
                <td>{{ product.barcode }}</td>
                <td>{{ product.name }}</td>
                <td>{{ product.name2 }}</td>
                <td>{{ product.className }}</td>
                <td>${{ product.salesPrice.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
          <div class="table-footer">
            <p>全{{ products.length }}件中 {{ displayStart }}-{{ displayEnd }}件を表示</p>
            <div class="pagination">
              <button
                :disabled="currentPage === 1"
                @click="currentPage--"
              >
                前へ
              </button>
              <span>{{ currentPage }} / {{ totalPages }}</span>
              <button
                :disabled="currentPage === totalPages"
                @click="currentPage++"
              >
                次へ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- トースト通知 -->
    <Toast />
  </div>
</template>

<script setup lang="ts">
import type { Product } from '~/composables/useProduct'

// 認証ミドルウェアを適用
definePageMeta({
  middleware: 'auth'
})

// 認証チェック
const { user, isAuthenticated, signOut, checkAuth } = useAuth()
const router = useRouter()

// Composables
const { products, loadProducts, clearCache } = useProduct()
const toast = useToast()

// アップロード関連
const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const isDragOver = ref(false)
const uploading = ref(false)
const uploadProgress = ref(0)

// ページネーション
const currentPage = ref(1)
const itemsPerPage = 10

const totalPages = computed(() => Math.ceil(products.value.length / itemsPerPage))
const displayStart = computed(() => (currentPage.value - 1) * itemsPerPage + 1)
const displayEnd = computed(() => Math.min(currentPage.value * itemsPerPage, products.value.length))
const displayProducts = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return products.value.slice(start, end)
})

// 最終更新日時
const lastUpdated = computed(() => {
  return new Date().toLocaleString('ja-JP')
})

// ファイル選択ダイアログを開く
const openFileDialog = () => {
  fileInput.value?.click()
}

// ファイル選択
const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    selectedFile.value = target.files[0] || null
  }
}

// ドロップ
const handleDrop = (e: DragEvent) => {
  isDragOver.value = false
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    selectedFile.value = e.dataTransfer.files[0] || null
  }
}

// CSVをパース（改善版）
const parseCSV = (text: string): Product[] => {
  const lines = text.split('\n')
  
  // ヘッダー行をパース
  if (lines.length === 0 || !lines[0]) {
    throw new Error('CSVファイルが空です')
  }
  
  const headers = parseCSVLine(lines[0])
  console.log('CSVヘッダー:', headers)
  
  const products: Product[] = []
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]?.trim()
    if (!line) continue
    
    const values = parseCSVLine(line)
    const product: any = {}
    
    headers.forEach((header, index) => {
      product[header] = values[index] ?? ''
    })
    
    // 必須フィールドチェック
    if (!product.ITEM_BARCODE || !product.ITEM_NAME || !product.SALES_PRICE) {
      continue
    }
    
    const barcode = product.ITEM_BARCODE.trim()
    const salesPrice = parseFloat(product.SALES_PRICE)
    
    if (!barcode || isNaN(salesPrice)) {
      continue
    }
    
    products.push({
      id: barcode,
      barcode: barcode,
      name: product.ITEM_NAME.trim(),
      name2: product.ITEM_NAME2?.trim() || '',
      description: product.ITEM_DESC?.trim() || '',
      className: product.CLASS_NAME?.trim() || '',
      salesPrice: salesPrice,
      unitName: product.UNIT_NAME?.trim() || 'EA',
      enabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })
  }
  
  console.log(`✅ パース完了: ${products.length}件の商品`)
  if (products.length > 0) {
    console.log('最初の商品:', products[0])
  }
  
  return products
}

// CSV行をパース（ダブルクォートを考慮）
const parseCSVLine = (line: string): string[] => {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      // 両端の空白とダブルクォートを削除
      result.push(current.trim().replace(/^["']|["']$/g, ''))
      current = ''
    } else {
      current += char
    }
  }
  
  // 最後のフィールドも同様に処理
  result.push(current.trim().replace(/^["']|["']$/g, ''))
  return result
}

// アップロード
const handleUpload = async () => {
  if (!selectedFile.value) return
  
  if (!confirm('既存のデータが上書きされます。よろしいですか？')) {
    return
  }
  
  uploading.value = true
  uploadProgress.value = 0
  
  try {
    // CSVを読み込む
    const text = await selectedFile.value.text()
    uploadProgress.value = 30
    
    // パース
    const parsedProducts = parseCSV(text)
    uploadProgress.value = 50
    
    if (parsedProducts.length === 0) {
      throw new Error('有効な商品データが見つかりませんでした')
    }
    
    // Firestoreに保存
    const { $firebase } = useNuxtApp()
    const { collection, doc, setDoc, writeBatch } = await import('firebase/firestore')
    
    if (!$firebase.db) {
      throw new Error('Firebaseが初期化されていません')
    }
    
    const batch = writeBatch($firebase.db)
    
    const collectionName = useFirestoreCollection('products')
    
    // 既存データを削除してから追加
    parsedProducts.forEach((product, index) => {
      const docRef = doc($firebase.db!, collectionName, product.barcode)
      batch.set(docRef, product)
      
      // プログレス更新
      uploadProgress.value = 50 + Math.floor((index / parsedProducts.length) * 50)
    })
    
    await batch.commit()
    uploadProgress.value = 100
    
    // 成功
    toast.success(`${parsedProducts.length}件の商品データをアップロードしました`)
    
    // 再読み込み
    await loadProducts(true)
    
    // リセット
    selectedFile.value = null
    if (fileInput.value) {
      fileInput.value.value = ''
    }
    
    setTimeout(() => {
      uploadProgress.value = 0
    }, 2000)
  } catch (e: any) {
    console.error('Upload error:', e)
    toast.error(`アップロードに失敗しました: ${e.message}`)
    uploadProgress.value = 0
  } finally {
    uploading.value = false
  }
}

// データ全削除（テスト用）
const handleDeleteAll = async () => {
  const confirmed = confirm(
    '⚠️ 警告：すべての商品データを削除します。\n\nこの操作は取り消せません。本当に削除しますか？'
  )
  
  if (!confirmed) return
  
  const doubleConfirm = confirm(
    '最終確認：本当にすべてのデータを削除しますか？'
  )
  
  if (!doubleConfirm) return
  
  uploading.value = true
  
  try {
    const { $firebase } = useNuxtApp()
    const { collection, getDocs, writeBatch } = await import('firebase/firestore')
    
    if (!$firebase.db) {
      throw new Error('Firebaseが初期化されていません')
    }
    
    // すべての商品を取得
    const collectionName = useFirestoreCollection('products')
    const productsRef = collection($firebase.db, collectionName)
    const snapshot = await getDocs(productsRef)
    
    if (snapshot.empty) {
      toast.warning('削除する商品がありません')
      uploading.value = false
      return
    }
    
    // バッチで削除
    const batch = writeBatch($firebase.db)
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref)
    })
    
    await batch.commit()
    
    const deletedCount = snapshot.size
    
    // すべてのキャッシュをクリア
    clearCache()
    
    // uploading状態を解除
    uploading.value = false
    
    // 成功メッセージ
    toast.success(`${deletedCount}件の商品データを削除しました`)
    
    // ページを強制リロード（即座に実行）
    window.location.href = window.location.href
  } catch (e: any) {
    console.error('Delete error:', e)
    toast.error(`削除に失敗しました: ${e.message}`)
    uploading.value = false
  }
}

// ログアウト
const handleLogout = async () => {
  if (confirm('ログアウトしますか？')) {
    await signOut()
    toast.success('ログアウトしました')
    router.push('/price-labels/login')
  }
}

// 初回ロード
onMounted(() => {
  loadProducts(true)  // 強制リロード
})
</script>

<style scoped>
.manage-page {
  min-height: 100vh;
  background-color: #f9fafb;
}

/* ヘッダー */
.header {
  background-color: white;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem 1rem;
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

.logout-button,
.header-button {
  padding: 0.75rem 1.25rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-button {
  background-color: #ef4444;
}

.logout-button:hover {
  background-color: #dc2626;
}

.header-button:hover {
  background-color: #2563eb;
}

.header-button.secondary {
  background-color: #6b7280;
}

.header-button.secondary:hover {
  background-color: #4b5563;
}

/* メインコンテンツ */
.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* セクション */
.upload-section,
.preview-section {
  background-color: white;
  border-radius: 0.75rem;
  padding: 2rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.section-title .mdi {
  color: #3b82f6;
}

/* 現在のデータ */
.current-data {
  padding: 1rem;
  background-color: #f3f4f6;
  border-radius: 0.5rem;
  margin-bottom: 1.5rem;
}

.current-data p {
  margin-bottom: 0.25rem;
}

/* ドロップゾーン */
.dropzone {
  border: 3px dashed #d1d5db;
  border-radius: 0.75rem;
  padding: 3rem 1rem;
  text-align: center;
  transition: all 0.2s;
  margin-bottom: 1.5rem;
}

.dropzone.drag-over {
  border-color: #3b82f6;
  background-color: #eff6ff;
}

.dropzone-icon {
  font-size: 4rem;
  color: #9ca3af;
  margin-bottom: 1rem;
}

.dropzone-text {
  font-size: 1.125rem;
  color: #4b5563;
  margin-bottom: 0.5rem;
}

.dropzone-or {
  color: #9ca3af;
  margin: 1rem 0;
}

.select-button {
  padding: 0.75rem 1.5rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.select-button:hover {
  background-color: #2563eb;
}

.selected-file {
  margin-top: 1rem;
  font-size: 0.875rem;
  color: #059669;
  font-weight: 600;
}

/* アップロード情報 */
.upload-info {
  padding: 1rem;
  background-color: #fef3c7;
  border: 2px solid #fbbf24;
  border-radius: 0.5rem;
  margin-bottom: 1.5rem;
}

.upload-info h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #92400e;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.upload-info ul {
  margin-left: 1.5rem;
  color: #92400e;
  font-size: 0.875rem;
}

.upload-info li {
  margin-bottom: 0.25rem;
}

/* アップロードボタン */
.upload-button {
  width: 100%;
  padding: 1rem;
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
  justify-content: center;
  gap: 0.5rem;
}

.upload-button:hover:not(:disabled) {
  background-color: #059669;
}

.upload-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* データ全削除ボタン（テスト用） */
.delete-all-button {
  width: 100%;
  padding: 0.75rem;
  background-color: #dc2626;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.delete-all-button:hover {
  background-color: #b91c1c;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(220, 38, 38, 0.3);
}

/* プログレスバー */
.progress-bar {
  position: relative;
  height: 2.5rem;
  background-color: #e5e7eb;
  border-radius: 0.5rem;
  overflow: hidden;
  margin-top: 1rem;
}

.progress-fill {
  height: 100%;
  background-color: #10b981;
  transition: width 0.3s;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-weight: 600;
  color: #1f2937;
}

/* 空の状態 */
.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #9ca3af;
}

.empty-state .mdi {
  font-size: 4rem;
  margin-bottom: 1rem;
}

/* データテーブル */
.data-table {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background-color: #f3f4f6;
}

th {
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 600;
  color: #374151;
  border-bottom: 2px solid #e5e7eb;
}

td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  color: #1f2937;
}

tbody tr:hover {
  background-color: #f9fafb;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background-color: #f9fafb;
  border-top: 2px solid #e5e7eb;
}

.pagination {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.pagination button {
  padding: 0.5rem 1rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination button:hover:not(:disabled) {
  background-color: #2563eb;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* レスポンシブ */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }

  .header-actions {
    flex-wrap: wrap;
  }

  .table-footer {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>

