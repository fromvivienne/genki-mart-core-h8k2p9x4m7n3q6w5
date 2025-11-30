<template>
  <div class="mobile-page">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-icon">
        <img src="/images/genki_aka.jpg" alt="Genki Mart">
      </div>
      <div class="user-info" v-if="user">
        <span class="mdi mdi-account-circle"></span>
        {{ user.email }}
      </div>
    </div>

    <!-- メインコンテンツ -->
    <div class="content">
      <!-- スキャンボタン -->
      <button class="scan-button" @click="openScanner">
        <span class="mdi mdi-camera"></span>
        <span>バーコードをスキャン</span>
      </button>

      <!-- カート情報 -->
      <div class="cart-section">
        <div class="cart-header">
          <h2>
            <span class="mdi mdi-cart"></span>
            カート
          </h2>
          <div class="cart-count" v-if="cartCount > 0">
            {{ cartCount }}件
          </div>
        </div>

        <!-- カートが空の場合 -->
        <div v-if="isEmpty" class="empty-cart">
          <span class="mdi mdi-cart-outline"></span>
          <p>カートは空です</p>
          <p class="hint">上のボタンから商品をスキャンしてください</p>
        </div>

        <!-- カート内の商品 -->
        <div v-else class="cart-items">
          <div
            v-for="item in cart"
            :key="item.id"
            class="cart-item"
          >
            <div class="item-info">
              <div class="item-name">{{ item.name }}</div>
              <div class="item-details">
                <span class="item-barcode">{{ item.barcode }}</span>
                <span class="item-price">${{ item.salesPrice.toFixed(2) }}</span>
              </div>
            </div>
            <button class="remove-button" @click="handleRemove(item.id)">
              <span class="mdi mdi-delete"></span>
            </button>
          </div>
        </div>

        <!-- アクションボタン -->
        <div v-if="!isEmpty" class="cart-actions">
          <button class="clear-button" @click="handleClearCart">
            <span class="mdi mdi-delete-sweep"></span>
            カートをクリア
          </button>
        </div>
      </div>

      <!-- 説明 -->
      <div class="info-section">
        <div class="info-card">
          <span class="mdi mdi-information-outline"></span>
          <div>
            <h3>PCと同期されています</h3>
            <p>スキャンした商品は自動的にPCのカートにも反映されます</p>
          </div>
        </div>
      </div>
    </div>

    <!-- バーコードスキャナーモーダル -->
    <BarcodeScanner
      :show="showScanner"
      @close="showScanner = false"
      @scan="handleScan"
    />

    <!-- トースト通知 -->
    <Toast />
  </div>
</template>

<script setup lang="ts">
// ミドルウェア設定
definePageMeta({
  middleware: 'auth'
})

// Composables
const { user } = useAuth()
const { products, loadProducts, searchByBarcode } = useProduct()
const { cart, cartCount, isEmpty, addToCart, removeFromCart, clearCart, setOnCartChange } = useCart()
const { initSync, cleanupSync } = useCartSync()

const toast = useToast()

// 状態
const showScanner = ref(false)

// 商品データを読み込み
onMounted(async () => {
  // カート同期を初期化
  initSync(cart, setOnCartChange)
  
  // 商品データを読み込み
  await loadProducts()
})

// クリーンアップ
onUnmounted(() => {
  cleanupSync()
})

// スキャナーを開く
const openScanner = () => {
  showScanner.value = true
}

// バーコードスキャン成功時
const handleScan = (code: string) => {
  console.log('📱 スキャンしたバーコード:', code)

  const product = searchByBarcode(code)
  if (product) {
    const added = addToCart(product)
    if (added) {
      toast.success(`${product.name} をカートに追加しました！`)
      // バイブレーション（対応デバイスのみ）
      if (navigator.vibrate) {
        navigator.vibrate(200)
      }
    } else {
      toast.warning('この商品は既にカートに追加されています')
    }
  } else {
    toast.error('商品が見つかりませんでした')
    // エラー時のバイブレーション
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100])
    }
  }
}

// カートから削除
const handleRemove = (id: string) => {
  if (confirm('この商品をカートから削除しますか？')) {
    removeFromCart(id)
    toast.success('商品を削除しました')
  }
}

// カートをクリア
const handleClearCart = () => {
  if (confirm('カート内の全ての商品を削除しますか？')) {
    clearCart()
    toast.success('カートをクリアしました')
  }
}
</script>

<style scoped>
.mobile-page {
  min-height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

/* ヘッダー */
.header {
  background: rgba(255, 255, 255, 0.95);
  padding: 1rem 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-icon {
  display: flex;
  align-items: center;
}

.header-icon img {
  height: 40px;
  width: 40px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.user-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #6b7280;
  font-size: 0.875rem;
}

.user-info .mdi {
  font-size: 1.25rem;
}

/* メインコンテンツ */
.content {
  flex: 1;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* スキャンボタン */
.scan-button {
  background: white;
  border: none;
  border-radius: 1rem;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s;
}

.scan-button:active {
  transform: scale(0.95);
}

.scan-button .mdi {
  font-size: 4rem;
  color: #3b82f6;
}

.scan-button span:last-child {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

/* カートセクション */
.cart-section {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e5e7eb;
}

.cart-header h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.cart-header .mdi {
  color: #3b82f6;
  font-size: 1.5rem;
}

.cart-count {
  background: #3b82f6;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-weight: 600;
  font-size: 0.875rem;
}

/* 空のカート */
.empty-cart {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #9ca3af;
  padding: 2rem 0;
}

.empty-cart .mdi {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-cart p {
  margin: 0.5rem 0;
  font-size: 1rem;
}

.empty-cart .hint {
  font-size: 0.875rem;
  color: #6b7280;
}

/* カート内の商品 */
.cart-items {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.cart-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-weight: 600;
  color: #1f2937;
  font-size: 1rem;
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-details {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
}

.item-barcode {
  color: #6b7280;
  font-family: monospace;
}

.item-price {
  color: #10b981;
  font-weight: 600;
}

.remove-button {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 0.5rem;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s;
}

.remove-button:active {
  transform: scale(0.9);
}

.remove-button .mdi {
  font-size: 1.25rem;
}

/* カートアクション */
.cart-actions {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.clear-button {
  width: 100%;
  padding: 0.75rem;
  background: #6b7280;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.2s;
}

.clear-button:active {
  transform: scale(0.98);
  background: #4b5563;
}

/* 情報セクション */
.info-section {
  margin-top: auto;
}

.info-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 0.75rem;
  padding: 1rem;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.info-card .mdi {
  font-size: 1.5rem;
  color: #3b82f6;
  flex-shrink: 0;
}

.info-card h3 {
  margin: 0 0 0.25rem 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: #1f2937;
}

.info-card p {
  margin: 0;
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.4;
}

/* スクロールバー */
.cart-items::-webkit-scrollbar {
  width: 6px;
}

.cart-items::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.cart-items::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.cart-items::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>

