<template>
  <div class="page-container">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-content">
        <h1 class="header-title">
          <span class="mdi mdi-tag-multiple"></span> 値札作成
        </h1>
        <div class="header-actions">
          <!-- ログイン状態表示 -->
          <div class="auth-status">
            <div v-if="isAuthenticated" class="logged-in">
              <span class="mdi mdi-account-circle"></span>
              <span class="user-info">{{ user?.email || 'ログイン中' }}</span>
              <span class="sync-badge">
                <span class="mdi mdi-cloud-check"></span>
                カート同期ON
              </span>
            </div>
            <div v-else class="logged-out">
              <span class="mdi mdi-account-off"></span>
              <span>未ログイン（カート同期OFF）</span>
              <NuxtLink to="/price-labels/login" class="login-link">
                ログイン
              </NuxtLink>
            </div>
          </div>
          
          <NuxtLink to="/price-labels/manage" class="header-button">
            <span class="mdi mdi-cog"></span>
            CSV管理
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
      <!-- 左側：検索エリア -->
      <div class="left-section">
        <!-- 検索バー -->
        <PriceLabelSearchBar
          :categories="categories || []"
          @search="handleSearch"
        />

        <!-- 商品一覧 -->
        <div class="products-table-container">
          <h3 class="section-title">
            <span class="mdi mdi-package-variant"></span>
            商品一覧 ({{ displayProducts?.length || 0 }}件)
          </h3>
          <div class="table-wrapper">
            <table class="products-table">
              <thead>
                <tr>
                  <th class="sticky-col sticky-action">操作</th>
                  <th>バーコード</th>
                  <th>商品名</th>
                  <th>価格</th>
                  <th>ブランド</th>
                  <th>詳細</th>
                  <th>カテゴリー</th>
                  <th>単位</th>
                  <th>有効</th>
                  <th>作成日</th>
                  <th>更新日</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="product in displayProducts || []" :key="product.id" :class="{ 'in-cart': isInCart(product.id) }">
                  <td class="sticky-col sticky-action action">
                    <button 
                      class="add-button" 
                      :class="{ 'selected': isInCart(product.id) }"
                      @click="handleAddToCart(product)"
                      :disabled="isInCart(product.id)"
                    >
                      <span v-if="isInCart(product.id)" class="mdi mdi-check-circle"></span>
                      <span v-else class="mdi mdi-printer"></span>
                      {{ isInCart(product.id) ? '選択済み' : '追加' }}
                    </button>
                  </td>
                  <td class="barcode">{{ product.barcode }}</td>
                  <td class="product-name">{{ product.name }}</td>
                  <td class="price">${{ product.salesPrice.toFixed(2) }}</td>
                  <td class="brand">{{ product.name2 }}</td>
                  <td class="description">{{ product.description }}</td>
                  <td class="category">{{ product.className }}</td>
                  <td class="unit">{{ product.unitName }}</td>
                  <td class="enabled">{{ product.enabled ? '有効' : '無効' }}</td>
                  <td class="date">{{ product.createdAt ? new Date(product.createdAt).toLocaleDateString('ja-JP') : '-' }}</td>
                  <td class="date">{{ product.updatedAt ? new Date(product.updatedAt).toLocaleDateString('ja-JP') : '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 右側：カート（固定） -->
      <div class="right-section">
        <PriceLabelCart
          :items="cart || []"
          @edit="handleEditItem"
          @remove="handleRemoveItem"
          @clear="handleClearCart"
          @preview="handlePreview"
          @distribute="handleDistribute"
        />
      </div>
    </div>

    <!-- 編集モーダル -->
    <PriceLabelEditModal
      :show="showEditModal || false"
      :item="editingItem || null"
      @close="showEditModal = false"
      @save="handleSaveEdit"
    />

    <!-- トースト通知 -->
    <Toast />
  </div>
</template>

<script setup lang="ts">
import type { Product } from '~/composables/useProduct'
import type { CartItem } from '~/composables/useCart'

// Composables
const { products, categories, loading, error, loadProducts, searchByBarcode, search } = useProduct()
const { cart, addToCart, removeFromCart, clearCart, updateCartItem, setOnCartChange } = useCart()
const { user, isAuthenticated, checkAuth } = useAuth()
const { initSync, cleanupSync } = useCartSync()

const toast = useToast()
const router = useRouter()

// 表示する商品（初期状態は全商品）
const displayProducts = ref<Product[]>([])

// 編集モーダル
const showEditModal = ref(false)
const editingItem = ref<CartItem | null>(null)

// 初回ロード
onMounted(async () => {
  console.log('📍 ページマウント開始')
  
  // 認証状態をチェック（ログインは強制しない）
  await checkAuth()
  console.log('🔐 認証状態チェック完了:', isAuthenticated.value ? 'ログイン中' : '未ログイン')
  
  // カート同期を初期化
  initSync(cart, setOnCartChange)
  
  // 商品データを読み込み
  await loadProducts()
  displayProducts.value = products.value
  
  console.log('📍 ページマウント完了')
})

// コンポーネントのクリーンアップ
onUnmounted(() => {
  console.log('📍 ページアンマウント')
  cleanupSync()
})

// products が変更されたら displayProducts も更新
watch(products, (newProducts) => {
  if (displayProducts.value.length === 0) {
    displayProducts.value = newProducts
  }
})

// 検索処理
const handleSearch = (query: string, category: string, isBarcode: boolean) => {
  if (isBarcode) {
    // バーコード検索
    console.log('🔍 バーコード検索:', query)
    console.log('登録されている商品数:', products.value.length)
    
    // デバッグ：最初の5件のバーコードを表示
    if (products.value.length > 0) {
      console.log('サンプルバーコード（最初の5件）:')
      products.value.slice(0, 5).forEach(p => {
        console.log(`  - バーコード: "${p.barcode}" 商品名: ${p.name}`)
      })
    }
    
    const product = searchByBarcode(query)
    if (product) {
      console.log('✅ 商品が見つかりました:', product)
      // 自動的にカートに追加
      const added = addToCart(product)
      if (added) {
        toast.success(`${product.name} をカートに追加しました`)
      } else {
        toast.warning('この商品は既にカートに追加されています')
      }
    } else {
      console.log('❌ 商品が見つかりませんでした')
      console.log('検索したバーコード:', `"${query}"`, 'length:', query.length)
      toast.error('商品が見つかりませんでした')
    }
  } else {
    // 商品名・カテゴリー検索
    displayProducts.value = search(query, category)
  }
}

// カートに追加
const handleAddToCart = (product: Product) => {
  const added = addToCart(product)
  if (added) {
    toast.success(`${product.name} をカートに追加しました`)
  } else {
    toast.warning('この商品は既にカートに追加されています')
  }
}

// 商品編集
const handleEditItem = (item: CartItem) => {
  editingItem.value = item
  showEditModal.value = true
}

// 編集保存
const handleSaveEdit = (data: Partial<CartItem>) => {
  if (editingItem.value) {
    updateCartItem(editingItem.value.id, data)
    toast.success('商品情報を更新しました')
  }
}

// カートに商品が入っているかチェック
const isInCart = (productId: string): boolean => {
  return cart.value.some(item => item.id === productId)
}

// カートから削除
const handleRemoveItem = (id: string) => {
  if (confirm('カート内の商品をすべて削除しますか？')) {
    removeFromCart(id)
    toast.success('商品を削除しました')
  }
}

// カートをクリア
const handleClearCart = () => {
  clearCart()
  toast.success('カートをクリアしました')
}

// 印刷プレビューへ
const handlePreview = () => {
  console.log('印刷プレビューボタンクリック: カート内の商品数 =', cart.value.length)
  console.log('カートの内容:', cart.value)
  router.push('/price-labels/preview')
}

// 店舗配信へ
const handleDistribute = () => {
  console.log('店舗配信ボタンクリック: カート内の商品数 =', cart.value.length)
  console.log('カートの内容:', cart.value)
  router.push('/price-labels/distribute')
}
</script>

<style scoped>
.page-container {
  height: 100vh;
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
  align-items: center;
}

.auth-status {
  margin-right: 1rem;
  padding-right: 1rem;
  border-right: 2px solid #e5e7eb;
}

.logged-in,
.logged-out {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.logged-in {
  color: #059669;
  font-weight: 600;
}

.logged-in .mdi {
  font-size: 1.5rem;
}

.user-info {
  color: #374151;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sync-badge {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  background-color: #d1fae5;
  color: #065f46;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.sync-badge .mdi {
  font-size: 1rem;
}

.logged-out {
  color: #6b7280;
  font-weight: 500;
}

.logged-out .mdi {
  font-size: 1.25rem;
}

.login-link {
  padding: 0.375rem 0.75rem;
  background-color: #3b82f6;
  color: white;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s;
}

.login-link:hover {
  background-color: #2563eb;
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
  width: 100%;
  padding: 1.5rem;
  display: grid;
  grid-template-columns: 1fr 420px;
  gap: 1.5rem;
  overflow: hidden;
}

.left-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.right-section {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

/* 商品一覧テーブル */
.products-table-container {
  background-color: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.section-title .mdi {
  color: #3b82f6;
}

.table-wrapper {
  flex: 1;
  overflow-x: auto;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}

.products-table {
  width: max-content;
  min-width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.products-table thead {
  background-color: #f3f4f6;
  position: sticky;
  top: 0;
  z-index: 15;
}

.products-table th {
  padding: 0.75rem 1rem;
  text-align: center;
  font-weight: 600;
  color: #374151;
  border-bottom: 2px solid #e5e7eb;
  white-space: nowrap;
}

.products-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  color: #1f2937;
}

.products-table tbody tr:hover {
  background-color: #f9fafb;
}

.products-table tbody tr:last-child td {
  border-bottom: none;
}

/* カートに追加済みの行 */
.products-table tbody tr.in-cart {
  background-color: #f3f4f6;
  opacity: 0.7;
}

.products-table tbody tr.in-cart:hover {
  background-color: #e5e7eb;
}

/* カートに追加済みの行の固定列 */
.products-table tbody tr.in-cart .sticky-col {
  background-color: #f3f4f6;
}

.products-table tbody tr.in-cart:hover .sticky-col {
  background-color: #e5e7eb;
}

.barcode {
  font-family: monospace;
  font-size: 0.8rem;
  color: #6b7280;
  min-width: 120px;
}

.product-name {
  font-weight: 500;
  color: #1f2937;
  max-width: 300px;
}

.brand {
  color: #6b7280;
  max-width: 100px;
}

.category {
  font-size: 0.75rem;
  color: #9ca3af;
  min-width: 120px;
}

.description {
  color: #6b7280;
  font-size: 0.8rem;
  min-width: 150px;
  max-width: 250px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.unit {
  color: #6b7280;
  font-size: 0.8rem;
  min-width: 80px;
}

.enabled {
  font-size: 0.75rem;
  font-weight: 600;
  min-width: 60px;
  text-align: center;
}

.date {
  color: #6b7280;
  font-size: 0.75rem;
  min-width: 100px;
  white-space: nowrap;
}

.price {
  font-weight: 600;
  color: #059669;
  text-align: right;
}

/* 固定列 */
.sticky-col {
  position: sticky;
  background-color: white;
  z-index: 5;
}

.products-table thead .sticky-col {
  background-color: #f3f4f6;
  z-index: 20;
}

.sticky-action {
  left: 0;
  min-width: 100px;
}

/* 固定列の右側に影をつける */
.sticky-action::after {
  content: '';
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 10px;
  pointer-events: none;
  border-right: 1px solid #e5e7eb;
}

/* 全列の右側に仕切り線をつける（最後の列以外） */
.products-table th:not(:last-child),
.products-table td:not(:last-child) {
  position: relative;
}

.products-table th:not(:last-child)::after,
.products-table td:not(:last-child)::after {
  content: '';
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 1px;
  background-color: #e5e7eb;
  pointer-events: none;
}

.action {
  text-align: center;
}

.add-button {
  padding: 0.5rem 0.75rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  white-space: nowrap;
  width: 80px;
}

.add-button:hover:not(:disabled) {
  background-color: #2563eb;
}

.add-button:disabled {
  cursor: not-allowed;
}

.add-button.selected {
  background-color: #10b981;
}

.add-button.selected:hover {
  background-color: #10b981;
}

.add-button .mdi {
  font-size: 1rem;
}

/* スクロールバーのスタイリング */
.left-section::-webkit-scrollbar,
.table-wrapper::-webkit-scrollbar {
  width: 8px;
}

.left-section::-webkit-scrollbar-track,
.table-wrapper::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.left-section::-webkit-scrollbar-thumb,
.table-wrapper::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.left-section::-webkit-scrollbar-thumb:hover,
.table-wrapper::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* レスポンシブ */
@media (max-width: 1024px) {
  .page-container {
    height: auto;
    min-height: 100vh;
    overflow: auto;
  }

  .main-content {
    grid-template-columns: 1fr;
    overflow: auto;
  }

  .left-section,
  .right-section {
    overflow: visible;
  }

  .table-wrapper {
    max-height: none;
  }

  .products-table {
    font-size: 0.75rem;
  }

  .products-table th,
  .products-table td {
    padding: 0.5rem;
  }
}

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

  .products-table {
    font-size: 0.7rem;
  }

  .add-button {
    padding: 0.375rem 0.75rem;
    font-size: 0.75rem;
  }
  
  .barcode,
  .brand,
  .category {
    display: none;
  }
}
</style>

