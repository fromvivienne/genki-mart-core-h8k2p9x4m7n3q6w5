<template>
  <div class="product-card">
    <div class="product-info">
      <h4 class="product-name">
        <span class="mdi mdi-package-variant"></span> {{ product.name }}
      </h4>
      <p v-if="product.name2" class="product-brand">{{ product.name2 }}</p>
      <p v-if="product.className" class="product-category">
        <span class="mdi mdi-tag"></span> {{ product.className }}
      </p>
      <p class="product-price">${{ product.salesPrice.toFixed(2) }}</p>
    </div>
    <button class="add-button" @click="handleAdd">
      <span class="mdi mdi-cart-plus"></span>
      カートに追加
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Product } from '~/composables/useProduct'

const props = defineProps<{
  product: Product
}>()

const emit = defineEmits<{
  (e: 'add', product: Product): void
}>()

const handleAdd = () => {
  emit('add', props.product)
}
</script>

<style scoped>
.product-card {
  background-color: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1rem;
  transition: all 0.2s;
}

.product-card:hover {
  border-color: #3b82f6;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.product-info {
  margin-bottom: 1rem;
}

.product-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.product-name .mdi {
  color: #3b82f6;
}

.product-brand {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
}

.product-category {
  font-size: 0.75rem;
  color: #9ca3af;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
}

.product-category .mdi {
  font-size: 0.875rem;
}

.product-price {
  font-size: 1.5rem;
  font-weight: bold;
  color: #059669;
}

.add-button {
  width: 100%;
  padding: 0.75rem 1rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.add-button:hover {
  background-color: #2563eb;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.add-button:active {
  transform: translateY(0);
}

.add-button .mdi {
  font-size: 1.25rem;
}
</style>

