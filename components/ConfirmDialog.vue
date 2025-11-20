<template>
  <div class="dialog-container">
    <TransitionGroup name="dialog">
      <div
        v-for="dialog in dialogs"
        :key="dialog.id"
        class="dialog-overlay"
        @click.self="respond(dialog.id, false)"
        @keydown.stop
        @keyup.stop
      >
        <div :class="['dialog-content', `dialog-${dialog.type}`]" @click.stop>
          <div class="dialog-header">
            <h3 class="dialog-title">{{ dialog.title }}</h3>
          </div>
          <div class="dialog-body">
            <p class="dialog-message" v-html="dialog.message"></p>
          </div>
          <div class="dialog-footer">
            <button
              @click="respond(dialog.id, false)"
              class="btn-cancel"
            >
              {{ dialog.cancelText }}
            </button>
            <button
              @click="respond(dialog.id, true)"
              :class="['btn-confirm', `btn-${dialog.type}`]"
            >
              {{ dialog.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { useConfirm } from '../composables/useConfirm'

const { dialogs, respond } = useConfirm()
</script>

<style scoped>
.dialog-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 9999;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  z-index: 9999;
}

.dialog-content {
  background-color: white;
  border-radius: 0.75rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  max-width: 400px;
  width: 90%;
  overflow: hidden;
}

.dialog-header {
  padding: 1.5rem 1.5rem 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.dialog-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.dialog-body {
  padding: 1.5rem;
}

.dialog-message {
  color: #4b5563;
  line-height: 1.6;
  margin: 0;
}

.dialog-footer {
  padding: 1rem 1.5rem;
  background-color: #f9fafb;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.btn-cancel,
.btn-confirm {
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.btn-cancel {
  background-color: white;
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.btn-cancel:hover {
  background-color: #f9fafb;
  border-color: #9ca3af;
}

.btn-confirm {
  color: white;
}

.btn-danger {
  background-color: #ef4444;
}

.btn-danger:hover {
  background-color: #dc2626;
}

.btn-warning {
  background-color: #f59e0b;
}

.btn-warning:hover {
  background-color: #d97706;
}

.btn-info {
  background-color: #3b82f6;
}

.btn-info:hover {
  background-color: #2563eb;
}

/* アニメーション */
.dialog-enter-active,
.dialog-leave-active {
  transition: all 0.3s ease;
}

.dialog-enter-from {
  opacity: 0;
}

.dialog-enter-from .dialog-content {
  transform: scale(0.9) translateY(-20px);
}

.dialog-leave-to {
  opacity: 0;
}

.dialog-leave-to .dialog-content {
  transform: scale(0.9) translateY(20px);
}

.dialog-enter-active .dialog-content,
.dialog-leave-active .dialog-content {
  transition: transform 0.3s ease;
}
</style>

