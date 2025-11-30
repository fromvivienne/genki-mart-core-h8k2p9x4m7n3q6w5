<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-overlay" @click="handleClose">
        <div class="modal-container" @click.stop>
          <!-- ヘッダー -->
          <div class="modal-header">
            <h3>📸 バーコードスキャン</h3>
            <button class="close-button" @click="handleClose">
              <span class="mdi mdi-close"></span>
            </button>
          </div>

          <!-- カメラビュー -->
          <div class="scanner-container">
            <div v-if="!isScanning" class="loading">
              <span class="mdi mdi-loading mdi-spin"></span>
              <p>カメラを起動中...</p>
            </div>
            <div id="reader" ref="readerRef"></div>
          </div>

          <!-- 説明 -->
          <div class="scanner-info">
            <p>バーコードを画面中央に合わせてください</p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { Html5Qrcode } from 'html5-qrcode'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'scan', code: string): void
}>()

const readerRef = ref<HTMLElement | null>(null)
const isScanning = ref(false)
let html5QrCode: Html5Qrcode | null = null

// カメラを起動
const startScanner = async () => {
  if (!props.show) return

  try {
    html5QrCode = new Html5Qrcode('reader')

    const config = {
      fps: 10,
      qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
        // バーコード読み取り枠：画面幅の90%、横長に
        const width = Math.floor(viewfinderWidth * 0.9)
        const height = Math.floor(width * 0.4)
        return { width, height }
      },
      videoConstraints: {
        facingMode: 'environment',
        aspectRatio: { ideal: 16/9 }
      }
    }

    await html5QrCode.start(
      { facingMode: 'environment' }, // 背面カメラを優先
      config,
      (decodedText) => {
        // バーコード読み取り成功
        console.log('📷 スキャン成功:', decodedText)
        emit('scan', decodedText)
        stopScanner()
        emit('close')
      },
      (errorMessage) => {
        // スキャン中のエラー（無視してOK）
      }
    )

    isScanning.value = true
    
    // カメラ起動後、videoとcanvasのサイズを強制的に調整
    nextTick(() => {
      const video = document.querySelector('#reader video') as HTMLVideoElement
      const canvas = document.querySelector('#reader canvas') as HTMLCanvasElement
      const container = document.querySelector('.scanner-container') as HTMLElement
      
      if (video && container) {
        video.style.width = '100%'
        video.style.height = '100%'
        video.style.objectFit = 'cover'
      }
      if (canvas && container) {
        canvas.style.width = '100%'
        canvas.style.height = '100%'
        canvas.style.objectFit = 'cover'
      }
    })
  } catch (error) {
    console.error('カメラの起動に失敗:', error)
    alert('カメラの起動に失敗しました。カメラの権限を確認してください。')
    emit('close')
  }
}

// カメラを停止
const stopScanner = async () => {
  if (html5QrCode) {
    try {
      await html5QrCode.stop()
      html5QrCode.clear()
    } catch (error) {
      console.error('カメラの停止に失敗:', error)
    }
    html5QrCode = null
    isScanning.value = false
  }
}

// モーダルを閉じる
const handleClose = () => {
  stopScanner()
  emit('close')
}

// モーダルが開いたらカメラを起動
watch(() => props.show, (newShow) => {
  if (newShow) {
    nextTick(() => {
      startScanner()
    })
  } else {
    stopScanner()
  }
})

// コンポーネントがアンマウントされたらカメラを停止
onUnmounted(() => {
  stopScanner()
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-container {
  width: 100%;
  height: 40vh;
  background-color: white;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.close-button {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  color: white;
}

.close-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

.close-button .mdi {
  font-size: 1.5rem;
}

.scanner-container {
  position: relative;
  width: 100%;
  flex: 1;
  background-color: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.loading {
  text-align: center;
  color: white;
}

.loading .mdi {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.loading p {
  margin: 0;
  font-size: 1rem;
}

#reader {
  width: 100% !important;
  height: 100% !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
}

#reader > div {
  width: 100% !important;
  height: 100% !important;
}

#reader video {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
}

#reader canvas {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
}

.scanner-info {
  padding: 1.5rem;
  text-align: center;
  background-color: #f9fafb;
}

.scanner-info p {
  margin: 0;
  color: #6b7280;
  font-size: 0.95rem;
}

/* トランジション */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  transform: scale(0.9);
}

/* レスポンシブ */
@media (max-width: 768px) {
  .modal-container {
    width: 100%;
    height: 100%;
    border-radius: 0;
  }
}
</style>

