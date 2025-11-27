<template>
  <div class="search-bar">
    <div class="search-section">
      <h3 class="section-title">
        <span class="mdi mdi-barcode-scan"></span> バーコードをスキャン
      </h3>
      <input
        ref="barcodeInput"
        v-model="barcodeQuery"
        type="text"
        class="search-input"
        placeholder="バーコードをスキャンしてください（USBスキャナーでバーコードを読み取ると自動で検索されます）"
        @keyup.enter="handleBarcodeSearch"
      />
    </div>

    <div class="search-section">
      <h3 class="section-title">
        <span class="mdi mdi-magnify"></span> 商品名で検索
      </h3>
      <div class="search-input-wrapper">
        <input
          v-model="nameQuery"
          type="text"
          class="search-input"
          placeholder="商品名を入力"
          @input="handleNameSearch"
        />
        <span class="mdi mdi-magnify search-icon"></span>
      </div>
    </div>

    <div class="search-section">
      <h3 class="section-title">
        <span class="mdi mdi-filter-variant"></span> カテゴリー
      </h3>
      <select v-model="selectedCategory" class="category-select" @change="handleCategoryChange">
        <option v-for="cat in categories" :key="cat" :value="cat">
          {{ cat }}
        </option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
const barcodeInput = ref<HTMLInputElement | null>(null)
const barcodeQuery = ref('')
const nameQuery = ref('')
const selectedCategory = ref('すべて')

const emit = defineEmits<{
  (e: 'search', query: string, category: string, isBarcode: boolean): void
}>()

const props = defineProps<{
  categories: string[]
}>()

// バーコード検索
const handleBarcodeSearch = () => {
  const barcode = barcodeQuery.value.trim()
  if (barcode) {
    emit('search', barcode, selectedCategory.value, true)
    barcodeQuery.value = '' // クリアして次のスキャンに備える
    // フォーカスを戻す
    nextTick(() => {
      barcodeInput.value?.focus()
    })
  }
}

// 商品名検索
const handleNameSearch = () => {
  emit('search', nameQuery.value, selectedCategory.value, false)
}

// カテゴリー変更
const handleCategoryChange = () => {
  emit('search', nameQuery.value, selectedCategory.value, false)
}

// マウント時にバーコード入力欄にフォーカス
onMounted(() => {
  barcodeInput.value?.focus()
})
</script>

<style scoped>
.search-bar {
  background-color: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.search-section {
  margin-bottom: 1.5rem;
}

.search-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.section-title .mdi {
  color: #3b82f6;
  font-size: 1.25rem;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.search-input-wrapper {
  position: relative;
}

.search-icon {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  font-size: 1.25rem;
}

.category-select {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  background-color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.category-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.category-select:hover {
  border-color: #3b82f6;
}
</style>

