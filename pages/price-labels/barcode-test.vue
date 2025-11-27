<template>
  <div class="barcode-test-page">
    <div class="header">
      <h1>バーコードテスト</h1>
      <p>このページのバーコードを印刷して、スキャナーでテストできます</p>
      <button class="print-button" @click="handlePrint">
        <span class="mdi mdi-printer"></span>
        印刷する
      </button>
    </div>

    <div class="barcode-grid">
      <div v-for="item in testBarcodes" :key="item.barcode" class="barcode-card">
        <div class="product-info">
          <h3>{{ item.name }}</h3>
          <p class="price">${{ item.price }}</p>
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import JsBarcode from 'jsbarcode'

// テスト用バーコードリスト
const testBarcodes = ref([
  {
    barcode: '4532463111307',
    name: 'KOCHI ICE YUZU DRINK 200ML',
    price: '2.99'
  },
  {
    barcode: '4901111874220',
    name: 'AGF BLENDY BOTTLE 80G',
    price: '5.49'
  },
  {
    barcode: '4904621090418',
    name: 'DAISHO OOMUGI WAKABA IRI AOJIRU 84G',
    price: '12.99'
  },
  {
    barcode: '4902102078429',
    name: 'KAO MERIT RINSE IN SHAMPOO 480ML',
    price: '8.99'
  },
  {
    barcode: '4901301289575',
    name: 'LION KIREI KIREI HAND SOAP 250ML',
    price: '4.99'
  },
  {
    barcode: '4901301236661',
    name: 'LION TOP NANOX DEODORANT 400G',
    price: '7.99'
  }
])

const barcodeRefs = ref<{ [key: string]: any }>({})

const setBarcodeRef = (el: any, barcode: string) => {
  if (el) {
    barcodeRefs.value[barcode] = el
  }
}

// バーコード生成
const generateBarcodes = () => {
  testBarcodes.value.forEach(item => {
    const svgElement = barcodeRefs.value[item.barcode]
    if (svgElement) {
      try {
        JsBarcode(svgElement, item.barcode, {
          format: 'EAN13',
          width: 2,
          height: 60,
          displayValue: false,
          margin: 10
        })
      } catch (error) {
        console.error('バーコード生成エラー:', error)
      }
    }
  })
}

const handlePrint = () => {
  window.print()
}

onMounted(() => {
  // 少し遅延させてからバーコードを生成
  setTimeout(() => {
    generateBarcodes()
  }, 100)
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

.print-button {
  background-color: #10b981;
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 0.5rem;
  font-size: 1rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: background-color 0.2s;
}

.print-button:hover {
  background-color: #059669;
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
}

.instructions li {
  color: #475569;
  line-height: 2;
  font-size: 1rem;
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
  }
}
</style>

