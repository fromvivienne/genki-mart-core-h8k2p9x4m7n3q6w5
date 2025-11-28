<template>
  <div class="barcode-test-page">
    <div class="header">
      <h1>バーコードテスト</h1>
      <p>このページのバーコードを印刷して、スキャナーでテストできます</p>
      <div class="button-group">
        <button class="refresh-button" @click="handleRefresh" :disabled="loading">
          <span class="mdi" :class="loading ? 'mdi-loading mdi-spin' : 'mdi-refresh'"></span>
          データを再取得
        </button>
        <button class="print-button" @click="handlePrint" :disabled="testBarcodes.length === 0">
          <span class="mdi mdi-printer"></span>
          印刷する
        </button>
      </div>
    </div>

    <div v-if="loading" class="loading-message">
      <span class="mdi mdi-loading mdi-spin"></span>
      <p>商品データを読み込み中...</p>
    </div>

    <div v-else-if="testBarcodes.length === 0" class="empty-message">
      <span class="mdi mdi-alert-circle"></span>
      <p>商品データが見つかりません</p>
    </div>

    <div v-else class="barcode-grid">
      <div v-for="item in testBarcodes" :key="item.barcode" class="barcode-card">
        <div class="product-info">
          <h3>{{ item.name }}</h3>
          <p class="brand" v-if="item.name2">{{ item.name2 }}</p>
          <p class="price">${{ item.price.toFixed(2) }}</p>
        </div>
        <svg :ref="el => setBarcodeRef(el, item.barcode)" class="barcode-image"></svg>
        <p class="barcode-number">{{ item.barcode }}</p>
      </div>
    </div>

    <div class="instructions">
      <h2>テスト手順</h2>
      <ol>
        <li>「印刷する」ボタンをクリック</li>
        <li>印刷されたバーコードを準備</li>
        <li>値札作成画面（/price-labels）に移動</li>
        <li>バーコード入力欄をクリック</li>
        <li>USBスキャナーでバーコードを読み取る</li>
        <li>商品が自動的にカートに追加されることを確認</li>
      </ol>
      <div class="note">
        <span class="mdi mdi-information"></span>
        <p>このページには、DBに登録されている実際の商品のバーコードが表示されます（最大6件）</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import JsBarcode from 'jsbarcode'

// Composables
const { products, loadProducts } = useProduct()

const loading = ref(false)
const testBarcodes = ref<Array<{
  barcode: string
  name: string
  name2: string
  price: number
}>>([])

const barcodeRefs = ref<{ [key: string]: any }>({})

const setBarcodeRef = (el: any, barcode: string) => {
  if (el) {
    barcodeRefs.value[barcode] = el
  }
}

// DBから商品データを取得してテスト用バーコードを生成
const loadTestBarcodes = async () => {
  loading.value = true
  try {
    await loadProducts()
    
    // 有効な商品（価格0ドル以上）から最大6件を取得
    const enabledProducts = products.value
      .filter(p => p.enabled && p.barcode && p.salesPrice > 0)
      .slice(0, 6)
    
    testBarcodes.value = enabledProducts.map(p => ({
      barcode: p.barcode,
      name: p.name,
      name2: p.name2 || '',
      price: p.salesPrice
    }))

    console.log(`✅ ${testBarcodes.value.length}件の商品をロードしました`)
    
    // バーコードを生成
    setTimeout(() => {
      generateBarcodes()
    }, 100)
  } catch (error) {
    console.error('商品データの読み込みエラー:', error)
  } finally {
    loading.value = false
  }
}

// バーコード生成
const generateBarcodes = () => {
  testBarcodes.value.forEach(item => {
    const svgElement = barcodeRefs.value[item.barcode]
    if (svgElement) {
      try {
        // バーコードの長さに応じてフォーマットを自動判定
        const format = item.barcode.length === 13 ? 'EAN13' : 
                      item.barcode.length === 8 ? 'EAN8' : 
                      'CODE128'
        
        JsBarcode(svgElement, item.barcode, {
          format: format,
          width: 2,
          height: 60,
          displayValue: false,
          margin: 10
        })
      } catch (error) {
        console.error(`バーコード生成エラー (${item.barcode}):`, error)
        // CODE128で再試行
        try {
          JsBarcode(svgElement, item.barcode, {
            format: 'CODE128',
            width: 2,
            height: 60,
            displayValue: false,
            margin: 10
          })
        } catch (e) {
          console.error('バーコード生成に完全に失敗:', e)
        }
      }
    }
  })
}

const handlePrint = () => {
  window.print()
}

const handleRefresh = async () => {
  await loadTestBarcodes()
}

onMounted(() => {
  loadTestBarcodes()
})
</script>

<style scoped>
.barcode-test-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.header {
  text-align: center;
  margin-bottom: 3rem;
}

.header h1 {
  font-size: 2rem;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.header p {
  color: #64748b;
  margin-bottom: 1.5rem;
}

.button-group {
  display: flex;
  gap: 1rem;
  justify-content: center;
  align-items: center;
}

.print-button,
.refresh-button {
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 0.5rem;
  font-size: 1rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s;
}

.print-button {
  background-color: #10b981;
}

.print-button:hover:not(:disabled) {
  background-color: #059669;
}

.print-button:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.refresh-button {
  background-color: #3b82f6;
}

.refresh-button:hover:not(:disabled) {
  background-color: #2563eb;
}

.refresh-button:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.loading-message,
.empty-message {
  text-align: center;
  padding: 3rem;
  color: #64748b;
}

.loading-message .mdi,
.empty-message .mdi {
  font-size: 3rem;
  margin-bottom: 1rem;
  display: block;
}

.loading-message p,
.empty-message p {
  font-size: 1.125rem;
}

.barcode-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.barcode-card {
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 1.5rem;
  text-align: center;
  background-color: white;
}

.product-info {
  margin-bottom: 1rem;
}

.product-info h3 {
  font-size: 1rem;
  color: #1e293b;
  margin-bottom: 0.5rem;
  min-height: 2.5rem;
}

.brand {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0.25rem 0;
}

.price {
  font-size: 1.5rem;
  font-weight: bold;
  color: #ef4444;
  margin: 0;
}

.barcode-image {
  width: 100%;
  height: auto;
  margin: 1rem 0;
}

.barcode-number {
  font-family: 'Courier New', monospace;
  font-size: 1.25rem;
  font-weight: bold;
  color: #1e293b;
  margin: 0;
}

.instructions {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 2rem;
  margin-top: 3rem;
}

.instructions h2 {
  font-size: 1.5rem;
  color: #1e293b;
  margin-bottom: 1rem;
}

.instructions ol {
  padding-left: 1.5rem;
  margin-bottom: 1.5rem;
}

.instructions li {
  color: #475569;
  line-height: 2;
  font-size: 1rem;
}

.note {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  background-color: #dbeafe;
  border: 1px solid #93c5fd;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-top: 1rem;
}

.note .mdi {
  font-size: 1.5rem;
  color: #3b82f6;
  flex-shrink: 0;
}

.note p {
  margin: 0;
  color: #1e40af;
  font-size: 0.95rem;
}

/* 印刷用スタイル */
@media print {
  .header,
  .instructions {
    display: none;
  }

  .barcode-test-page {
    padding: 0;
  }

  .barcode-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1cm;
    page-break-inside: avoid;
  }

  .barcode-card {
    border: 2px solid #000;
    page-break-inside: avoid;
    padding: 1cm;
  }
}

@media screen {
  @media (max-width: 768px) {
    .barcode-grid {
      grid-template-columns: 1fr;
    }
    
    .button-group {
      flex-direction: column;
      width: 100%;
    }
    
    .print-button,
    .refresh-button {
      width: 100%;
    }
  }
}
</style>
