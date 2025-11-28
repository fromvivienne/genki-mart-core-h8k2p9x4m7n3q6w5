<template>
  <div class="cart-container">
    <div class="cart-header">
      <h3 class="cart-title">
        <span class="mdi mdi-cart"></span>
        印刷カート ({{ items.length }}件)
      </h3>
      <button v-if="items.length > 0" class="clear-button" @click="handleClearAll">
        <span class="mdi mdi-delete-sweep"></span>
        すべてクリア
      </button>
    </div>

    <div v-if="items.length === 0" class="empty-cart">
      <span class="mdi mdi-cart-outline empty-icon"></span>
      <p>商品が選択されていません</p>
      <p class="empty-hint">バーコードをスキャンして商品を追加してください</p>
    </div>

    <div v-else class="cart-items">
      <div v-for="item in items" :key="item.id" class="cart-item">
        <div class="item-info">
          <h4 class="item-name">{{ getDisplayName(item) }}</h4>
          <p v-if="getDisplayName2(item)" class="item-brand">{{ getDisplayName2(item) }}</p>
          <p class="item-price">${{ getDisplayPrice(item).toFixed(2) }}</p>
        </div>
        <div class="item-actions">
          <button class="action-button edit-button" @click="handleEdit(item)" title="編集">
            <span class="mdi mdi-pencil"></span>
          </button>
          <button class="action-button delete-button" @click="handleRemove(item.id)" title="削除">
            <span class="mdi mdi-delete"></span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="items.length > 0" class="button-group">
      <button
        class="distribute-button"
        @click="handleDistribute"
      >
        <span class="mdi mdi-send"></span>
        店舗配信
      </button>
      
      <button
        class="preview-button"
        @click="handlePreview"
      >
        <span class="mdi mdi-printer"></span>
        印刷プレビュー
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CartItem } from '~/composables/useCart'

const props = defineProps<{
  items: CartItem[]
}>()

const emit = defineEmits<{
  (e: 'edit', item: CartItem): void
  (e: 'remove', id: string): void
  (e: 'clear'): void
  (e: 'preview'): void
  (e: 'distribute'): void
}>()

const { getDisplayName, getDisplayName2, getDisplayPrice } = useCart()

const handleEdit = (item: CartItem) => {
  emit('edit', item)
}

const handleRemove = (id: string) => {
  emit('remove', id)
}

const handleClearAll = () => {
  if (confirm('カート内の商品をすべて削除しますか？')) {
    emit('clear')
  }
}

const handlePreview = () => {
  emit('preview')
}

const handleDistribute = () => {
  emit('distribute')
}
</script>

<style scoped>
.cart-container {
  background-color: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e5e7eb;
  flex-shrink: 0;
}

.cart-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.cart-title .mdi {
  color: #3b82f6;
  font-size: 1.5rem;
}

.clear-button {
  padding: 0.5rem 1rem;
  background-color: #ef4444;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.clear-button:hover {
  background-color: #dc2626;
}

.empty-cart {
  text-align: center;
  padding: 3rem 1rem;
  color: #9ca3af;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-cart p {
  margin-bottom: 0.5rem;
}

.empty-hint {
  font-size: 0.875rem;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  flex: 1;
  overflow-y: auto;
  padding-right: 0.5rem;
  min-height: 0;
}

.cart-item {
  display: flex;
  align-items: flex-start;
  padding: 0.5rem;
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  transition: all 0.2s;
  position: relative;
  min-height: 6.5rem;
}

.cart-item:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.item-info {
  flex: 1;
  padding-right: 2.6rem;
}

.item-name {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.item-brand {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.item-price {
  font-size: 1.125rem;
  font-weight: bold;
  color: #059669;
}

.item-actions {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  flex-shrink: 0;
}

.action-button {
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border: none;
  border-radius: 0.375rem;
  font-size: 1.25rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.edit-button {
  background-color: #f59e0b;
  color: white;
}

.edit-button:hover {
  background-color: #d97706;
}

.delete-button {
  background-color: #ef4444;
  color: white;
}

.delete-button:hover {
  background-color: #dc2626;
}

.preview-button {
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
  flex-shrink: 0;
}

.preview-button:hover {
  background-color: #059669;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.preview-button .mdi {
  font-size: 1.5rem;
}

/* ボタングループ */
.button-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex-shrink: 0;
}

.distribute-button {
  width: 100%;
  padding: 1rem;
  background-color: #3b82f6;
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
  flex-shrink: 0;
}

.distribute-button:hover {
  background-color: #2563eb;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.distribute-button .mdi {
  font-size: 1.5rem;
}

/* スクロールバーのスタイリング */
.cart-items::-webkit-scrollbar {
  width: 8px;
}

.cart-items::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.cart-items::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.cart-items::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>

