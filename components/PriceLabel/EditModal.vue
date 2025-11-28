<template>
  <div v-if="show" class="modal-overlay" @click.self="handleClose">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title">
          <span class="mdi mdi-pencil"></span>
          商品情報の編集
        </h2>
        <button class="close-button" @click="handleClose">
          <span class="mdi mdi-close"></span>
        </button>
      </div>

      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">商品名:</label>
          <input
            v-model="editData.name"
            type="text"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label class="form-label">ブランド名:</label>
          <input
            v-model="editData.name2"
            type="text"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label class="form-label">価格:</label>
          <div class="price-input-wrapper">
            <span class="currency">$</span>
            <input
              v-model.number="editData.price"
              type="number"
              step="0.01"
              min="0"
              class="form-input price-input"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">商品詳細 (任意):</label>
          <input
            v-model="editData.description"
            type="text"
            class="form-input"
            placeholder="例: 88G"
          />
        </div>

        <div class="form-group">
          <label class="form-label">追加情報 (任意):</label>
          <input
            v-model="editData.additionalInfo"
            type="text"
            class="form-input"
            placeholder="例: MADE IN JAPAN"
          />
        </div>

        <div class="form-group">
          <label class="form-label">カテゴリー:</label>
          <input
            v-model="editData.className"
            type="text"
            class="form-input"
            disabled
          />
        </div>

        <div class="warning-message">
          <span class="mdi mdi-alert"></span>
          この編集は印刷時のみ有効です。元のデータは変更されません。
        </div>
      </div>

      <div class="modal-footer">
        <button class="cancel-button" @click="handleClose">
          キャンセル
        </button>
        <button class="save-button" @click="handleSave">
          <span class="mdi mdi-content-save"></span>
          保存
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CartItem } from '~/composables/useCart'

const props = defineProps<{
  show: boolean
  item: CartItem | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', data: Partial<CartItem>): void
}>()

const editData = reactive({
  name: '',
  name2: '',
  price: 0,
  description: '',
  additionalInfo: '',
  className: ''
})

// itemが変更されたら editData を更新
watch(() => props.item, (newItem) => {
  if (newItem) {
    editData.name = newItem.editedName || newItem.name
    editData.name2 = newItem.editedName2 || newItem.name2 || ''
    editData.price = newItem.editedPrice !== undefined ? newItem.editedPrice : newItem.salesPrice
    editData.description = newItem.editedDescription || newItem.description || ''
    editData.additionalInfo = newItem.editedAdditionalInfo || ''
    editData.className = newItem.className
  }
}, { immediate: true })

const handleClose = () => {
  emit('close')
}

const handleSave = () => {
  emit('save', {
    editedName: editData.name,
    editedName2: editData.name2,
    editedPrice: editData.price,
    editedDescription: editData.description,
    editedAdditionalInfo: editData.additionalInfo
  })
  handleClose()
}

// ESCキーで閉じる
onMounted(() => {
  const handleEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && props.show) {
      handleClose()
    }
  }
  window.addEventListener('keydown', handleEsc)
  onUnmounted(() => {
    window.removeEventListener('keydown', handleEsc)
  })
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background-color: white;
  border-radius: 0.75rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 2px solid #e5e7eb;
}

.modal-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.modal-title .mdi {
  color: #3b82f6;
}

.close-button {
  padding: 0.5rem;
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  border-radius: 0.375rem;
  transition: all 0.2s;
}

.close-button:hover {
  background-color: #f3f4f6;
  color: #1f2937;
}

.close-button .mdi {
  font-size: 1.5rem;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group:last-of-type {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: all 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input:disabled {
  background-color: #f3f4f6;
  color: #9ca3af;
  cursor: not-allowed;
}

.price-input-wrapper {
  position: relative;
}

.currency {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1rem;
  font-weight: 600;
  color: #6b7280;
}

.price-input {
  padding-left: 2.5rem;
}

.warning-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background-color: #fef3c7;
  border: 1px solid #fbbf24;
  border-radius: 0.5rem;
  color: #92400e;
  font-size: 0.875rem;
  margin-top: 1.25rem;
}

.warning-message .mdi {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 2px solid #e5e7eb;
}

.cancel-button,
.save-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-button {
  background-color: #f3f4f6;
  color: #1f2937;
}

.cancel-button:hover {
  background-color: #e5e7eb;
}

.save-button {
  background-color: #3b82f6;
  color: white;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.save-button:hover {
  background-color: #2563eb;
}

.save-button .mdi {
  font-size: 1.25rem;
}
</style>

