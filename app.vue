<template>
  <div>
    <NuxtPage />
    <Toast />
    <ConfirmDialog />
  </div>
</template>

<script setup>
import Toast from './components/Toast.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
</script>

<style>
/* グローバルスタイル */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #f9fafb;
}
</style>