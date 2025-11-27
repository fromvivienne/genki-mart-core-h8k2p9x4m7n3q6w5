<template>
  <div class="preview-page">
    <!-- コンパクトヘッダー（印刷時は非表示） -->
    <div class="compact-header no-print">
      <button class="compact-button" @click="goBack">
        <span class="mdi mdi-arrow-left"></span>
        戻る
      </button>
      <button class="compact-button print" @click="handlePrint">
        <span class="mdi mdi-printer"></span>
        印刷
      </button>
    </div>

    <!-- プレビューエリア -->
    <div class="preview-container">
      <div class="a4-page">
        <div
          v-for="index in 10"
          :key="index"
          class="price-label"
          :class="{ 'empty-label': index > cart.length }"
        >
          <template v-if="index <= cart.length">
            <!-- ブランド名（左上、小サイズ） -->
            <div class="label-brand">
              {{ getDisplayName2(cart[index - 1]) || '　' }}
            </div>

            <!-- 商品名（中央上、大サイズ・太字） -->
            <div class="label-name">
              {{ getDisplayName(cart[index - 1]) }}
            </div>

            <!-- 商品詳細（小サイズ） -->
            <div class="label-description">
              {{ getDisplayDescription(cart[index - 1]) || '　' }}
            </div>

            <!-- 追加情報（小サイズ） -->
            <div class="label-additional">
              {{ getDisplayAdditionalInfo(cart[index - 1]) || '　' }}
            </div>

            <!-- 価格エリア -->
            <div class="label-price-container">
              <!-- ドルマーク（左端固定） -->
              <div class="label-dollar">$</div>
              <!-- 価格（中央） -->
              <div class="label-price-wrapper">
                <!-- 整数部分 -->
                <span 
                  class="label-price-integer"
                  :class="`label-price-integer-${getPriceDigits(getDisplayPrice(cart[index - 1]))}digit`"
                >
                  {{ Math.floor(getDisplayPrice(cart[index - 1])) }}
                </span>
                <!-- MADE IN 表示 -->
                <span class="label-made-in">
                  <!-- 動的バージョン（将来CSVに国情報が追加されたら使用） -->
                  <!-- MADE IN {{ cart[index - 1].unitName || 'JAPAN' }} -->
                  <!-- 固定バージョン（現在使用中） -->
                  MADE IN JAPAN
                </span>
                <!-- 小数点部分 -->
                <span class="label-price-decimal">
                  .{{ (getDisplayPrice(cart[index - 1]) % 1).toFixed(2).slice(2) }}
                </span>
              </div>
            </div>

            <!-- カテゴリー（下部、小サイズ） -->
            <div class="label-category">
              {{ cart[index - 1].className || '　' }}
            </div>
          </template>
          <template v-else>
            <!-- 空の枠 -->
            <div class="label-brand">　</div>
            <div class="label-name">　</div>
            <div class="label-description">　</div>
            <div class="label-additional">　</div>
            <div class="label-price-container">
              <div class="label-dollar">$</div>
              <div class="label-price-wrapper">
                <span class="label-price-integer">　</span>
                <span class="label-made-in">　</span>
                <span class="label-price-decimal">　</span>
              </div>
            </div>
            <div class="label-category">　</div>
          </template>
        </div>
      </div>
    </div>

    <!-- 空のカート警告 -->
    <div v-if="cart.length === 0" class="empty-warning no-print">
      <span class="mdi mdi-alert"></span>
      <p>カートに商品が追加されていません</p>
      <button class="compact-button" @click="goBack">
        <span class="mdi mdi-arrow-left"></span>
        値札作成画面に戻る
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const { cart, getDisplayName, getDisplayName2, getDisplayPrice, getDisplayDescription, getDisplayAdditionalInfo } = useCart()
const router = useRouter()

// 価格の整数部分の桁数を取得
const getPriceDigits = (price: number) => {
  return Math.floor(price).toString().length
}

// 戻る
const goBack = () => {
  router.push('/price-labels')
}

// 印刷
const handlePrint = () => {
  window.print()
}

// カートの内容を確認
onMounted(() => {
  console.log('印刷プレビュー画面: カート内の商品数 =', cart.value.length)
  console.log('カートの内容:', cart.value)
  
  if (cart.value.length === 0) {
    console.warn('カートが空です！値札作成画面に戻ります')
    // 即座に戻る（デバッグのため）
    goBack()
  } else {
    console.log('✅ カートにデータあり。印刷プレビューを表示します')
  }
})
</script>

<style scoped>
.preview-page {
  height: 100vh;
  background-color: #e5e7eb;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* コンパクトヘッダー */
.compact-header {
  position: fixed;
  top: 10px;
  right: 10px;
  display: flex;
  gap: 0.5rem;
  z-index: 1000;
}

.compact-button {
  padding: 0.5rem 1rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.compact-button:hover {
  background-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.15);
}

.compact-button.print {
  background-color: #10b981;
}

.compact-button.print:hover {
  background-color: #059669;
}

/* プレビューコンテナ */
.preview-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  box-sizing: border-box;
}

/* A4ページ */
.a4-page {
  width: 210mm;
  height: 297mm;
  max-width: 90vw;
  max-height: 95vh;
  background-color: white;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  padding: 0;
  display: grid;
  grid-template-columns: 80mm 80mm;
  grid-template-rows: 55mm 55mm 55mm 55mm 55mm;
  gap: 0;
  box-sizing: border-box;
  justify-content: center;
  align-content: center;
}

/* 値札 */
.price-label {
  border: 1px solid #cccccc;
  padding: 1mm 2mm;
  display: flex;
  flex-direction: column;
  page-break-inside: avoid;
  box-sizing: border-box;
  position: relative;
}

/* 上部の2重線（固定位置） */
.price-label::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 10mm;
  border-bottom: 3px double #000;
  pointer-events: none;
}

/* 下部の1本線（固定位置） */
.price-label::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 10mm;
  border-bottom: 1px solid #000;
  pointer-events: none;
}

/* 下にボックスがある場合は下線を消す（1-8番目） */
.price-label:nth-child(-n+8) {
  border-bottom: none;
}

/* 右にボックスがある場合は右線を消す（奇数番目 = 左列） */
.price-label:nth-child(odd) {
  border-right: none;
}

.empty-label {
  background-color: #fff;
}

.label-brand {
  font-family: Arial, sans-serif;
  font-size: 10px;
  font-weight: 700;
  color: #000;
  margin-bottom: 1px;
  text-align: left;
  line-height: 1.2;
  min-height: 12px;
}

.label-name {
  font-family: 'Arial Black', Arial, sans-serif;
  font-size: 16px;
  font-weight: 900;
  color: #000;
  margin-bottom: 2px;
  line-height: 1.1;
  text-align: left;
  min-height: 18px;
  letter-spacing: -0.02em;
}

.label-description {
  font-family: Arial, sans-serif;
  font-size: 8px;
  font-weight: 400;
  color: #000;
  margin-bottom: 1px;
  text-align: left;
  line-height: 1.2;
  min-height: 10px;
}

.label-additional {
  font-family: Arial, sans-serif;
  font-size: 8px;
  font-weight: 400;
  color: #000;
  margin-bottom: 3px;
  text-align: right;
  line-height: 1.2;
  min-height: 10px;
}

/* 価格コンテナ */
.label-price-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 2mm 0;
}

/* ドルマーク（ボックス全体に対して絶対位置・固定） */
.label-dollar {
  position: absolute;
  left: 5mm;
  top: 26mm;
  font-family: Impact, 'Arial Black', Arial, sans-serif;
  font-size: 50px;
  font-weight: 900;
  color: #000;
  pointer-events: none;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
}

/* 価格ラッパー（中央配置） */
.label-price-wrapper {
  display: flex;
  align-items: baseline;
  justify-content: center;
  line-height: 1;
}

/* 整数部分（大きく） */
.label-price-integer {
  position: absolute;
  font-family: Impact, 'Arial Black', Arial, sans-serif;
  font-weight: 900;
  color: #000;
  letter-spacing: 0mm;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
}

/* 1桁用（例: 5） - ここに専用スタイルを追加 */
.label-price-integer-1digit {
  font-size: 110px;
  left: 33mm;
  bottom: 9mm;
  transform: scaleX(1.7);
}

/* 2桁用（例: 59） - ここに専用スタイルを追加 */
.label-price-integer-2digit {
  font-size: 110px;
  left: 23mm;
  bottom: 8mm;
  transform: scaleX(1.3);
}

/* 3桁用（例: 599） - ここに専用スタイルを追加 */
.label-price-integer-3digit {
  font-size: 100px;
  left: 16mm;
  bottom: 10mm;
  transform: scaleY(1.1);
}

/* MADE IN 表示 */
.label-made-in {
  position: absolute;
  font-family: Arial, sans-serif;
  font-size: 12px;
  font-weight: 900;
  color: #000;
  letter-spacing: 0em;
  right: 2mm;
  top: 16mm;
  text-align: right;
}

/* 小数点部分（小さく） */
.label-price-decimal {
  position: absolute;
  font-family: Impact, 'Arial Black', Arial, sans-serif;
  font-size: 60px;
  font-weight: 900;
  color: #000;
  letter-spacing: 0em;
  left: 56mm;
  bottom: 19mm;
  transform: scale(1.2, 1.2);
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
}

.label-category {
  font-family: Arial, sans-serif;
  font-size: 8px;
  font-weight: 700;
  color: #000;
  text-align: center;
  line-height: 1.2;
  margin-top: auto;
  min-height: 10px;
}


/* 空のカート警告 */
.empty-warning {
  max-width: 600px;
  margin: 4rem auto;
  padding: 3rem;
  background-color: white;
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.empty-warning .mdi {
  font-size: 4rem;
  color: #f59e0b;
  margin-bottom: 1rem;
}

.empty-warning p {
  font-size: 1.25rem;
  color: #1f2937;
  margin-bottom: 2rem;
}

/* 印刷用スタイル */
@media print {
  .no-print {
    display: none !important;
  }

  .preview-page {
    background-color: white;
  }

  .preview-container {
    padding: 0;
  }

  .a4-page {
    width: 210mm;
    height: 297mm;
    box-shadow: none;
    margin: 0;
    padding: 0;
    page-break-after: always;
    justify-content: center;
    align-content: center;
  }

  .price-label {
    border: 1px solid #cccccc;
    page-break-inside: avoid;
  }

  /* 下にボックスがある場合は下線を消す（1-8番目） */
  .price-label:nth-child(-n+8) {
    border-bottom: none;
  }

  /* 右にボックスがある場合は右線を消す（奇数番目 = 左列） */
  .price-label:nth-child(odd) {
    border-right: none;
  }

  @page {
    size: A4;
    margin: 0;
  }
}

/* レスポンシブ */
@media (max-width: 768px) {
  .compact-header {
    top: 5px;
    right: 5px;
    gap: 0.25rem;
  }

  .compact-button {
    padding: 0.4rem 0.8rem;
    font-size: 0.75rem;
  }

  .preview-container {
    padding: 0.5rem;
  }

  .a4-page {
    max-width: 95vw;
    max-height: 97vh;
  }
}
</style>

