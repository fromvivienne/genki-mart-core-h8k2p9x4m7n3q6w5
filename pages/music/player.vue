<template>
  <div class="player-page">
    <!-- ヘッダー -->
    <div class="page-header">
      <h1 class="page-title">
        <span class="mdi mdi-play-circle"></span> プレイヤー
      </h1>
      <div class="header-logo-wrapper">
        <img src="/images/genki_aka.jpg" alt="Genki Mart" class="header-logo" />
      </div>
    </div>

    <!-- アプリインストール案内（PWAモード時は非表示） -->
    <div v-if="!isStandalone" class="install-guide-section">
      <div class="install-guide">
        <button 
          @click="toggleInstallGuide" 
          class="install-toggle"
          :class="{ 'expanded': showInstallGuide }"
        >
          <span class="mdi mdi-cellphone-arrow-down"></span>
          <span>アプリとしてインストールできます</span>
          <span class="mdi" :class="showInstallGuide ? 'mdi-chevron-up' : 'mdi-chevron-down'"></span>
        </button>
        
        <div v-show="showInstallGuide" class="install-section">
          <div class="install-platform">
            <div class="platform-header">
              <span class="mdi mdi-android"></span>
              <strong>Android (Chrome)</strong>
            </div>
            <ol class="install-steps">
              <li>画面右上のメニュー（⋮）をタップ</li>
              <li>「アプリをインストール」または「ホーム画面に追加」を選択</li>
              <li>「インストール」をタップ</li>
            </ol>
          </div>

          <div class="install-platform">
            <div class="platform-header">
              <span class="mdi mdi-apple"></span>
              <strong>iOS (Safari)</strong>
            </div>
            <ol class="install-steps">
              <li>画面下部の共有ボタン（<span class="mdi mdi-export-variant"></span>）をタップ</li>
              <li>「ホーム画面に追加」を選択</li>
              <li>「追加」をタップ</li>
            </ol>
          </div>
          
          <p class="install-note">
            <span class="mdi mdi-information-outline"></span>
            インストール後は、ホーム画面のアイコンから直接プレイヤーを起動できます
          </p>
        </div>
      </div>
    </div>
    
    <div class="player-content">
      <!-- セット選択 -->
      <div class="set-selector">
        <label class="select-label">セットを選択</label>
        <select v-model="selectedSetId" class="set-select" @change="onSetChange">
          <option value="">セットを選択してください</option>
          <option v-for="set in sets" :key="set.id" :value="set.id">
            {{ set.name }}
          </option>
        </select>
      </div>

      <!-- プレイヤーエリア -->
      <div v-if="selectedSetId" class="player-area">
        <!-- 再生状態表示 -->
        <div class="playback-info">
          <div class="info-card">
            <div class="info-label">
              <span class="mdi mdi-playlist-music"></span> プレイリスト
            </div>
            <div class="info-value">
              {{ currentPlaylist?.name || '' }}
            </div>
          </div>

          <div class="info-card">
            <div class="info-label">
              <span class="mdi mdi-music-note"></span> 再生中の楽曲
            </div>
            <div class="info-value">
              {{ currentTrack?.title || '' }}
            </div>
            <div v-if="currentTrack?.artist" class="info-subtitle">
              {{ currentTrack.artist }}
            </div>
          </div>

          <div class="info-card">
            <div class="info-label">
              <span class="mdi mdi-clock-outline"></span> 状態
            </div>
            <div class="info-value">
              {{ playbackStatus }}
            </div>
          </div>

          <!-- VUメーター -->
          <div v-if="isPlaying" class="vu-meter">
            <div class="vu-meter-label">
              <span class="mdi mdi-waveform"></span> 音声レベル
              <span class="vu-meter-value">{{ Math.round(currentAudioLevel) }}%</span>
            </div>
            <div class="vu-meter-container">
              <div class="vu-meter-scale">
                <span class="scale-mark">MIN</span>
                <span class="scale-mark">-20</span>
                <span class="scale-mark">-10</span>
                <span class="scale-mark">-5</span>
                <span class="scale-mark scale-mark-zero">0</span>
                <span class="scale-mark scale-mark-red">+3</span>
                <span class="scale-mark scale-mark-red">MAX</span>
              </div>
              <div class="vu-meter-bar">
                <!-- 背景のグラデーション -->
                <div class="vu-meter-background"></div>
                <!-- 実際の音量バー -->
                <div 
                  class="vu-meter-fill" 
                  :style="{ width: `${currentAudioLevel}%` }"
                ></div>
                <!-- ピークインジケーター -->
                <div 
                  class="vu-meter-peak" 
                  :style="{ left: `${peakLevel}%` }"
                ></div>
              </div>
            </div>
            
            <!-- 楽曲統計 -->
            <div v-if="trackStats.sampleCount > 0" class="track-stats">
              <div class="stats-title">この楽曲の音量統計</div>
              <div class="stats-grid">
                <div class="stat-item">
                  <span class="stat-label">最小</span>
                  <span class="stat-value">{{ Math.round(trackStats.minLevel) }}%</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">平均</span>
                  <span class="stat-value">{{ Math.round(trackStats.avgLevel) }}%</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">最大</span>
                  <span class="stat-value">{{ Math.round(trackStats.maxLevel) }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- コントロールボタン -->
        <div class="controls">
          <!-- 左: 前の曲 -->
          <div class="control-left">
            <button 
              @click="playPreviousTrack"
              class="btn-transport"
              :disabled="!isPlaying"
              title="前の曲"
            >
              <span class="mdi mdi-skip-previous"></span>
            </button>
          </div>
          
          <!-- 中央: 再生/一時停止・停止 -->
          <div class="control-center">
            <!-- 再生/一時停止ボタン -->
            <button 
              v-if="!isPlaying" 
              @click="resumePlayback" 
              class="btn-play-large"
              :disabled="!selectedSetId && !isPaused"
              title="再生"
            >
              <span class="mdi mdi-play"></span>
            </button>
            <button 
              v-else 
              @click="pausePlayback" 
              class="btn-pause-large"
              title="一時停止"
            >
              <span class="mdi mdi-pause"></span>
            </button>
            
            <!-- 停止ボタン（小） -->
            <button 
              @click="stopPlayback" 
              class="btn-stop-small"
              :disabled="!isPlaying && !isPaused"
            >
              <span class="mdi mdi-stop"></span>
            </button>
          </div>
          
          <!-- 右: 次の曲 -->
          <div class="control-right">
            <button 
              @click="playNextTrack"
              class="btn-transport"
              :disabled="!isPlaying"
              title="次の曲"
            >
              <span class="mdi mdi-skip-next"></span>
            </button>
          </div>
        </div>

        <!-- プログレスバー -->
        <div v-if="(isPlaying || isPaused) && currentTrack" class="progress-section">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: `${playbackProgress}%` }"
            ></div>
          </div>
          <div class="progress-time">
            <span>{{ formatTime(currentTime) }}</span>
            <span>{{ formatTime(currentTrack.duration) }}</span>
          </div>
        </div>

        <!-- 次の切り替え時間 -->
        <div v-if="nextPlaylistChange" class="next-change">
          <span class="mdi mdi-timer-outline"></span>
          次のプレイリスト切り替え: {{ nextPlaylistChange.time }} ({{ nextPlaylistChange.name }})
        </div>

      </div>

      <!-- セット未選択時 -->
      <div v-else class="empty-state">
        <div class="empty-icon">
          <span class="mdi mdi-package-variant"></span>
        </div>
        <p class="empty-text">セットを選択してください</p>
      </div>
    </div>

    <!-- フッタ -->
    <div class="page-footer">
      Ver. {{ deployDate }}
    </div>

    <!-- Audio要素（非表示） -->
    <audio 
      ref="audioElement"
      crossorigin="anonymous"
      @ended="onTrackEnded"
      @timeupdate="onTimeUpdate"
      @error="onAudioError"
      @loadstart="() => console.log('🔄 audio loadstart')"
      @loadeddata="() => console.log('📦 audio loadeddata')"
      @loadedmetadata="() => console.log('📝 audio loadedmetadata')"
      @canplay="() => console.log('✅ audio canplay')"
      @canplaythrough="() => console.log('✅✅ audio canplaythrough')"
      @playing="() => console.log('▶️ audio playing')"
      @pause="() => console.log('⏸️ audio pause')"
      @waiting="() => console.log('⏳ audio waiting')"
      @stalled="() => console.log('⚠️ audio stalled')"
    ></audio>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore'
import { ref as storageRef, getDownloadURL } from 'firebase/storage'
import { useFirebase } from '../../composables/useFirebase'
import { useToast } from '../../composables/useToast'

const toast = useToast()
const { firestore, storage } = useFirebase()
const config = useRuntimeConfig()

// デプロイ日を取得
const deployDate = config.public.deployDate || 'Unknown'

// 状態管理
const sets = ref([])
const playlists = ref([])
const tracks = ref([])
const selectedSetId = ref('')
const currentPlaylistId = ref('')
const currentTrackIndex = ref(0)
const isPlaying = ref(false)
const isPaused = ref(false)
const audioElement = ref(null)
const currentTime = ref(0)

// Web Audio API - 音量自動正規化用
const audioContext = ref(null)
const sourceNode = ref(null)
const compressorNode = ref(null)
const gainNode = ref(null)
const analyserNode = ref(null)
const currentAudioLevel = ref(0) // VUメーター用の現在の音量レベル（0-100%）
const peakLevel = ref(0) // ピークレベル
const animationFrameId = ref(null)

// 楽曲ごとの音量統計
const trackStats = ref({
  trackId: null,
  trackTitle: '',
  minLevel: 100,
  maxLevel: 0,
  avgLevel: 0,
  sampleCount: 0,
  totalLevel: 0
})

// バックグラウンド再生サポート
const isPageVisible = ref(true)

// インストール案内
const showInstallGuide = ref(false)
const isStandalone = ref(false)

// PWAモードかどうかを判定
if (typeof window !== 'undefined') {
  isStandalone.value = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
}

const toggleInstallGuide = () => {
  showInstallGuide.value = !showInstallGuide.value
}

// Computed
const currentPlaylist = computed(() => 
  playlists.value.find(p => p.id === currentPlaylistId.value)
)

const currentTrack = computed(() => {
  if (!currentPlaylist.value || currentTrackIndex.value >= currentPlaylist.value.tracks?.length) {
    return null
  }
  const trackId = currentPlaylist.value.tracks[currentTrackIndex.value]
  return tracks.value.find(t => t.id === trackId)
})

// 現在のトラックが変更されたらMedia Sessionを更新
watch(currentTrack, () => {
  if (isPlaying.value) {
    updateMediaSession()
  }
})

const playbackProgress = computed(() => {
  if (!currentTrack.value || !currentTrack.value.duration) return 0
  return (currentTime.value / currentTrack.value.duration) * 100
})

const playbackStatus = computed(() => {
  if (isPaused.value) return '一時停止中'
  if (!isPlaying.value) return '停止中'
  if (!currentTrack.value) return '読み込み中...'
  return '再生中'
})

const nextPlaylistChange = computed(() => {
  if (!currentPlaylist.value) return null
  
  const now = new Date()
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  const currentTimeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`
  
  // 現在のプレイリストより後の時間のプレイリストを探す
  const sortedPlaylists = [...playlists.value]
    .filter(p => p.startTime && p.startTime > currentTimeStr)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
  
  if (sortedPlaylists.length > 0) {
    return {
      time: sortedPlaylists[0].startTime,
      name: sortedPlaylists[0].name
    }
  }
  
  return null
})

// データ読み込み
const loadSets = async () => {
  try {
    const q = query(collection(firestore, 'playlistSets'), orderBy('createdAt'))
    const querySnapshot = await getDocs(q)
    sets.value = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (error) {
    console.error('セット読み込みエラー:', error)
    toast.error('セットの読み込みに失敗しました')
  }
}

const loadPlaylists = async () => {
  if (!selectedSetId.value) return
  
  try {
    const playlistsRef = collection(firestore, 'playlists')
    const q = query(playlistsRef, where('setId', '==', selectedSetId.value), orderBy('createdAt', 'asc'))
    const querySnapshot = await getDocs(q)
    
    const loadedPlaylists = []
    querySnapshot.forEach((doc) => {
      loadedPlaylists.push({ id: doc.id, ...doc.data() })
    })
    
    // 開始時間順にソート（時間未設定は最後）
    playlists.value = loadedPlaylists.sort((a, b) => {
      if (a.startTime && b.startTime) {
        return a.startTime.localeCompare(b.startTime)
      }
      if (a.startTime && !b.startTime) return -1
      if (!a.startTime && b.startTime) return 1
      return 0
    })
  } catch (error) {
    console.error('プレイリスト読み込みエラー:', error)
    toast.error('プレイリストの読み込みに失敗しました')
  }
}

const loadTracks = async () => {
  try {
    const tracksRef = collection(firestore, 'tracks')
    const querySnapshot = await getDocs(tracksRef)
    tracks.value = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (error) {
    console.error('楽曲読み込みエラー:', error)
    toast.error('楽曲の読み込みに失敗しました')
  }
}

// プレイリスト選択ロジック
const selectAppropriatePlaylist = () => {
  if (playlists.value.length === 0) {
    toast.error('プレイリストが存在しません')
    return null
  }

  const now = new Date()
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  const currentTimeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`

  // 開始時間が設定されているプレイリストで、現在時刻以前の最新のものを選択
  const playlistsWithTime = playlists.value.filter(p => p.startTime && p.startTime <= currentTimeStr)
  
  if (playlistsWithTime.length > 0) {
    // 最も近い（最新の）プレイリストを選択
    return playlistsWithTime[playlistsWithTime.length - 1]
  }

  // 該当するプレイリストがない場合、時間が設定されている最後のプレイリストか、最初のプレイリストを選択
  const playlistsWithTimeAll = playlists.value.filter(p => p.startTime)
  if (playlistsWithTimeAll.length > 0) {
    // 時間が設定されている最後のプレイリスト（一番遅い時間）
    return playlistsWithTimeAll[playlistsWithTimeAll.length - 1]
  }

  // どれも時間が設定されていない場合、最初のプレイリストを選択
  return playlists.value[0]
}

// 再生制御
const resumePlayback = async () => {
  console.log('▶️ resumePlayback呼び出し')
  
  // Web Audio APIの初期化（初回のみ）
  if (!audioContext.value) {
    console.log('Web Audio API未初期化のため初期化します')
    initWebAudio()
  }
  
  // AudioContextをresumeする（ブラウザのautoplay制限対策）
  if (audioContext.value) {
    console.log('AudioContext state:', audioContext.value.state)
    if (audioContext.value.state === 'suspended') {
      console.log('AudioContextがsuspendedのためresumeします')
      await audioContext.value.resume()
      console.log('AudioContext resume完了, 新しいstate:', audioContext.value.state)
    }
  } else {
    console.warn('⚠️ AudioContextが初期化されていません')
  }
  
  // 一時停止からの再開
  if (isPaused.value) {
    console.log('一時停止からの再開')
    if (audioElement.value) {
      await audioElement.value.play()
      isPlaying.value = true
      isPaused.value = false
      
      // ビジュアライザーを再開
      if (analyserNode.value) {
        startVisualizer()
      }
      
      // Media Session更新
      updateMediaSession()
      
      toast.info('再生を再開しました')
    }
    return
  }
  
  // 初回再生開始
  try {
    console.log('初回再生開始処理')
    const playlist = selectAppropriatePlaylist()
    if (!playlist) {
      toast.error('再生可能なプレイリストがありません')
      return
    }

    if (!playlist.tracks || playlist.tracks.length === 0) {
      toast.error('プレイリストに楽曲が登録されていません')
      return
    }

    if (tracks.value.length === 0) {
      toast.error('楽曲データの読み込みに失敗しました')
      return
    }

    currentPlaylistId.value = playlist.id
    currentTrackIndex.value = 0
    isPlaying.value = true
    isPaused.value = false

    await playCurrentTrack()
    
    // Media Session設定
    updateMediaSession()

    toast.success(`再生開始: ${playlist.name}`)
  } catch (error) {
    console.error('❌ 再生開始エラー:', error)
    toast.error('再生の開始に失敗しました')
  }
}

const pausePlayback = () => {
  if (audioElement.value) {
    audioElement.value.pause()
  }
  isPlaying.value = false
  isPaused.value = true
  
  // ビジュアライザーを停止
  stopVisualizer()
  
  toast.info('一時停止しました')
}

const stopPlayback = () => {
  if (audioElement.value) {
    audioElement.value.pause()
    audioElement.value.currentTime = 0
  }
  isPlaying.value = false
  isPaused.value = false
  currentTime.value = 0
  
  // ビジュアライザーを停止
  stopVisualizer()

  toast.info('再生を停止しました')
}

const playCurrentTrack = async () => {
  console.log('🎵 playCurrentTrack呼び出し')
  
  if (!currentTrack.value) {
    console.error('❌ 再生する楽曲がありません')
    toast.error('再生する楽曲が見つかりません')
    return
  }

  console.log('再生する楽曲:', currentTrack.value.title)

  try {
    if (!currentTrack.value.filePath) {
      throw new Error('楽曲のfilePathが設定されていません')
    }

    // filePathからURLを取得
    console.log('Firebase StorageからURL取得中:', currentTrack.value.filePath)
    const fileRef = storageRef(storage, currentTrack.value.filePath)
    const audioUrl = await getDownloadURL(fileRef)
    console.log('URL取得成功:', audioUrl.substring(0, 50) + '...')
    
    if (audioElement.value) {
      console.log('audioElement.srcに設定します')
      audioElement.value.src = audioUrl
      console.log('audioElement.play()を呼び出します')
      await audioElement.value.play()
      console.log('✅ 再生開始成功')
      
      // AudioContextの状態確認
      if (audioContext.value) {
        console.log('AudioContext state after play:', audioContext.value.state)
      }
      
      // ビジュアライザーを開始（既に開始済みでも再度呼ぶ）
      if (analyserNode.value && isPlaying.value && !animationFrameId.value) {
        console.log('🎨 ビジュアライザーを起動します')
        startVisualizer()
      }
      
      // Media Session更新（曲が変わったとき）
      updateMediaSession()
    } else {
      console.error('❌ audioElementがnullです')
    }
  } catch (error) {
    console.error('❌ 楽曲再生エラー:', error)
    toast.error('楽曲の再生に失敗しました: ' + error.message)
  }
}

const playNextTrack = async () => {
  if (!isPlaying.value || !currentPlaylist.value) return
  
  currentTrackIndex.value++
  
  // プレイリストの最後に達した場合、最初に戻る
  if (currentTrackIndex.value >= currentPlaylist.value.tracks.length) {
    currentTrackIndex.value = 0
  }
  
  await playCurrentTrack()
  toast.info(`次の曲: ${currentTrack.value?.title || '不明'}`)
}

const playPreviousTrack = async () => {
  if (!isPlaying.value || !currentPlaylist.value) return
  
  currentTrackIndex.value--
  
  // プレイリストの最初より前に戻った場合、最後に移動
  if (currentTrackIndex.value < 0) {
    currentTrackIndex.value = currentPlaylist.value.tracks.length - 1
  }
  
  await playCurrentTrack()
  toast.info(`前の曲: ${currentTrack.value?.title || '不明'}`)
}

const onTrackEnded = async () => {
  // 曲が終わったタイミングで現在時刻に基づいて適切なプレイリストを選択
  const newPlaylist = selectAppropriatePlaylist()
  
  if (newPlaylist && newPlaylist.id !== currentPlaylistId.value) {
    // プレイリスト変更が必要な場合
    currentPlaylistId.value = newPlaylist.id
    currentTrackIndex.value = 0
    toast.info(`プレイリスト切り替え: ${newPlaylist.name}`)
    await playCurrentTrack()
  } else {
    // プレイリスト変更不要の場合、次の曲へ
    currentTrackIndex.value++

    if (currentTrackIndex.value >= currentPlaylist.value.tracks.length) {
      // プレイリストの最後まで再生した場合、最初に戻る
      currentTrackIndex.value = 0
    }

    await playCurrentTrack()
  }
}

const onTimeUpdate = () => {
  if (audioElement.value) {
    currentTime.value = audioElement.value.currentTime
  }
}

// 楽曲統計のリセット
const resetTrackStats = () => {
  if (!currentTrack.value) return
  
  trackStats.value = {
    trackId: currentTrack.value.id,
    trackTitle: currentTrack.value.title,
    minLevel: 100,
    maxLevel: 0,
    avgLevel: 0,
    sampleCount: 0,
    totalLevel: 0
  }
  console.log('📊 楽曲統計をリセット:', currentTrack.value.title)
}

// 楽曲統計の更新
const updateTrackStats = (level) => {
  if (!currentTrack.value) return
  
  // 楽曲が変わったらリセット
  if (trackStats.value.trackId !== currentTrack.value.id) {
    resetTrackStats()
  }
  
  // 統計を更新
  trackStats.value.sampleCount++
  trackStats.value.totalLevel += level
  trackStats.value.minLevel = Math.min(trackStats.value.minLevel, level)
  trackStats.value.maxLevel = Math.max(trackStats.value.maxLevel, level)
  trackStats.value.avgLevel = trackStats.value.totalLevel / trackStats.value.sampleCount
}

// VUメーターの更新
const startVisualizer = () => {
  console.log('🎨 VUメーター開始')
  
  if (!analyserNode.value) {
    console.error('❌ analyserNode が存在しません')
    return
  }
  
  console.log('✅ analyserNode OK, 音量分析開始')
  
  const bufferLength = analyserNode.value.frequencyBinCount
  const dataArray = new Uint8Array(bufferLength)
  console.log('bufferLength:', bufferLength)
  
  let frameCount = 0
  let peakHoldCounter = 0
  const peakHoldTime = 30 // ピークを保持するフレーム数（約0.5秒）
  
  // 楽曲統計をリセット
  resetTrackStats()
  
  const updateVisualizer = () => {
    if (!isPlaying.value || !analyserNode.value) {
      // 停止時はレベルをゼロに
      currentAudioLevel.value = 0
      peakLevel.value = 0
      console.log('⏸️ VUメーター停止（再生中ではない）')
      return
    }
    
    // 周波数データを取得
    analyserNode.value.getByteFrequencyData(dataArray)
    
    // 全周波数帯域の平均値を計算（RMS: Root Mean Square）
    let sum = 0
    for (let i = 0; i < bufferLength; i++) {
      sum += dataArray[i] * dataArray[i]
    }
    const rms = Math.sqrt(sum / bufferLength)
    
    // 0-100%に正規化（増幅して見やすく）
    const level = Math.min(100, (rms / 255) * 200)
    currentAudioLevel.value = level
    
    // 楽曲統計を更新（0.5秒に1回、フレーム30回ごと）
    if (frameCount % 30 === 0) {
      updateTrackStats(level)
    }
    
    // ピークレベルの更新
    if (level > peakLevel.value) {
      peakLevel.value = level
      peakHoldCounter = 0
    } else {
      peakHoldCounter++
      if (peakHoldCounter > peakHoldTime) {
        // ピークを徐々に減衰
        peakLevel.value = Math.max(0, peakLevel.value - 0.5)
      }
    }
    
    // デバッグ: 最初の10フレームだけログ出力
    if (frameCount < 10) {
      console.log(`フレーム ${frameCount}: レベル=${Math.round(level)}%, ピーク=${Math.round(peakLevel.value)}%`)
    }
    
    frameCount++
    
    // 次のフレームを予約
    animationFrameId.value = requestAnimationFrame(updateVisualizer)
  }
  
  // アニメーション開始
  console.log('✅ VUメーターアニメーション開始')
  updateVisualizer()
}

// VUメーターの停止
const stopVisualizer = () => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
    animationFrameId.value = null
  }
  currentAudioLevel.value = 0
  peakLevel.value = 0
  
  // 統計情報をコンソールに出力
  if (trackStats.value.sampleCount > 0) {
    console.log('📊 楽曲統計:', {
      楽曲: trackStats.value.trackTitle,
      最小: Math.round(trackStats.value.minLevel) + '%',
      平均: Math.round(trackStats.value.avgLevel) + '%',
      最大: Math.round(trackStats.value.maxLevel) + '%',
      サンプル数: trackStats.value.sampleCount
    })
  }
}

const onAudioError = (error) => {
  console.error('❌ Audio再生エラー:', error)
  if (audioElement.value) {
    console.error('audioElement.error:', audioElement.value.error)
    console.error('audioElement.networkState:', audioElement.value.networkState)
    console.error('audioElement.readyState:', audioElement.value.readyState)
  }
  toast.error('音声ファイルの読み込みに失敗しました')
}

const onSetChange = async () => {
  // セット変更時は停止
  if (isPlaying.value) {
    stopPlayback()
  }
  currentPlaylistId.value = ''
  currentTrackIndex.value = 0
  await loadPlaylists()
}

// Web Audio API - 音量自動正規化の初期化
const initWebAudio = () => {
  // 既に初期化済みの場合はスキップ
  if (audioContext.value || !audioElement.value) {
    console.log('Web Audio API: 既に初期化済みまたはaudioElementが未準備')
    return
  }
  
  try {
    console.log('Web Audio API: 初期化開始')
    
    // AudioContextを作成
    audioContext.value = new (window.AudioContext || window.webkitAudioContext)()
    console.log('AudioContext作成完了, state:', audioContext.value.state)
    
    // MediaElementSourceNodeを作成（既存のaudioElementを使用）
    // 注意: この時点でaudioElementからの直接出力は停止し、Web Audio APIを経由するようになる
    sourceNode.value = audioContext.value.createMediaElementSource(audioElement.value)
    console.log('MediaElementSourceNode作成完了')
    
    // DynamicsCompressorNode - 音量を自動圧縮・正規化
    compressorNode.value = audioContext.value.createDynamicsCompressor()
    compressorNode.value.threshold.setValueAtTime(-24, audioContext.value.currentTime) // dB
    compressorNode.value.knee.setValueAtTime(30, audioContext.value.currentTime)
    compressorNode.value.ratio.setValueAtTime(12, audioContext.value.currentTime)
    compressorNode.value.attack.setValueAtTime(0.003, audioContext.value.currentTime) // 秒
    compressorNode.value.release.setValueAtTime(0.25, audioContext.value.currentTime) // 秒
    console.log('DynamicsCompressor設定完了')
    
    // GainNode - 全体の音量調整
    gainNode.value = audioContext.value.createGain()
    gainNode.value.gain.setValueAtTime(1.0, audioContext.value.currentTime)
    console.log('GainNode設定完了, gain:', gainNode.value.gain.value)
    
    // AnalyserNode - 音声データの分析（ビジュアライザー用）
    analyserNode.value = audioContext.value.createAnalyser()
    analyserNode.value.fftSize = 256 // FFTサイズ（周波数分析の精度）
    analyserNode.value.smoothingTimeConstant = 0.8 // スムージング
    console.log('AnalyserNode作成完了')
    
    // ノードを接続: source → compressor → gain → analyser → destination
    sourceNode.value.connect(compressorNode.value)
    compressorNode.value.connect(gainNode.value)
    gainNode.value.connect(analyserNode.value)
    analyserNode.value.connect(audioContext.value.destination)
    console.log('ノード接続完了: source → compressor → gain → analyser → destination')
    
    // ビジュアライザーの更新を開始
    startVisualizer()
    
    console.log('✅ Web Audio API 音量自動正規化を初期化しました')
    toast.success('音量自動正規化を有効にしました')
  } catch (error) {
    console.error('❌ Web Audio API初期化エラー:', error)
    toast.error('音声処理の初期化に失敗しました: ' + error.message)
  }
}

// ヘルパー関数
const formatTime = (seconds) => {
  if (isNaN(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// Media Session API - バックグラウンド再生とOS統合
const updateMediaSession = () => {
  if (!('mediaSession' in navigator)) return
  
  if (!currentTrack.value) {
    navigator.mediaSession.metadata = null
    return
  }
  
  navigator.mediaSession.metadata = new MediaMetadata({
    title: currentTrack.value.title || '不明な曲',
    artist: currentTrack.value.artist || '不明なアーティスト',
    album: currentPlaylist.value?.name || 'プレイリスト',
    artwork: [
      { src: '/favicon/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/favicon/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ]
  })
  
  // メディアコントロールのアクションハンドラー
  navigator.mediaSession.setActionHandler('play', async () => {
    await resumePlayback()
  })
  
  navigator.mediaSession.setActionHandler('pause', () => {
    pausePlayback()
  })
  
  navigator.mediaSession.setActionHandler('previoustrack', async () => {
    if (isPlaying.value) {
      await playPreviousTrack()
    }
  })
  
  navigator.mediaSession.setActionHandler('nexttrack', async () => {
    if (isPlaying.value) {
      await playNextTrack()
    }
  })
  
  navigator.mediaSession.setActionHandler('stop', () => {
    stopPlayback()
  })
}

// Page Visibility API - ページの可視性変更の監視
const handleVisibilityChange = () => {
  isPageVisible.value = !document.hidden
  
  if (!document.hidden && isPlaying.value) {
    console.log('ページが再び表示されました')
    
    // 音声が停止している場合は再開を試みる
    if (audioElement.value && audioElement.value.paused && !isPaused.value) {
      audioElement.value.play().catch(err => {
        console.error('自動再生エラー:', err)
      })
    }
  } else if (document.hidden) {
    console.log('ページがバックグラウンドになりました')
  }
}

// ライフサイクル
onMounted(async () => {
  console.log('🚀 onMounted開始')
  console.log('audioElement:', audioElement.value)
  
  await Promise.all([loadSets(), loadTracks()])
  
  if (!selectedSetId.value && sets.value.length > 0) {
    // デフォルトセットがあればそれを選択
    const defaultSet = sets.value.find(s => s.isDefault)
    if (defaultSet) {
      selectedSetId.value = defaultSet.id
    } else if (sets.value.length === 1) {
      // デフォルトがなく、セットが1つだけの場合はそれを選択
      selectedSetId.value = sets.value[0].id
    }
    
    if (selectedSetId.value) {
      await loadPlaylists()
    }
  }
  
  // audioElementの確認
  console.log('audioElement確認:', audioElement.value ? '✅ OK' : '❌ NG')
  
  // Page Visibility APIのイベントリスナーを追加
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange)
    console.log('Page Visibility API監視開始')
  }
})

onUnmounted(() => {
  if (isPlaying.value) {
    stopPlayback()
  }
  
  // ビジュアライザーを停止
  stopVisualizer()
  
  // Web Audio APIのクリーンアップ
  if (audioContext.value) {
    if (sourceNode.value) {
      sourceNode.value.disconnect()
    }
    if (compressorNode.value) {
      compressorNode.value.disconnect()
    }
    if (gainNode.value) {
      gainNode.value.disconnect()
    }
    if (analyserNode.value) {
      analyserNode.value.disconnect()
    }
    audioContext.value.close()
    audioContext.value = null
  }
  
  // Page Visibility APIのイベントリスナーを削除
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
  
  // Media Session APIのクリーンアップ
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = null
    navigator.mediaSession.setActionHandler('play', null)
    navigator.mediaSession.setActionHandler('pause', null)
    navigator.mediaSession.setActionHandler('previoustrack', null)
    navigator.mediaSession.setActionHandler('nexttrack', null)
    navigator.mediaSession.setActionHandler('stop', null)
  }
})
</script>

<style scoped>
.player-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* フッタ */
.page-footer {
  flex-shrink: 0;
  padding: 0.75rem 1rem;
  text-align: center;
  font-size: 0.75rem;
  color: #9ca3af;
  background-color: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.page-header {
  position: relative;
  flex-shrink: 0;
  background-color: white;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.page-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
  margin: 0;
}

.header-logo-wrapper {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.header-logo {
  width: 3.5rem;
  height: 3.5rem;
  object-fit: cover;
  border-radius: 4px;
}

.player-content {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
  width: 100%;
}

/* セット選択 */
.set-selector {
  background-color: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
  margin-bottom: 2rem;
}

.select-label {
  display: block;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.set-select {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background-color: white;
  font-size: 1rem;
  color: #1f2937;
  cursor: pointer;
  transition: all 0.2s;
}

.set-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* プレイヤーエリア */
.player-area {
  background-color: white;
  padding: 2rem;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
}

/* 再生情報 */
.playback-info {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  margin-bottom: 1.5rem;
}

.info-card {
  padding: 0.75rem 1rem;
  background-color: #f9fafb;
  border-radius: 0.375rem;
  border: 1px solid #e5e7eb;
}

.info-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 0.375rem;
}

.info-value {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  min-height: 1.75rem;
  display: block;
}

.info-subtitle {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

/* コントロール */
.controls {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  min-height: 80px;
}

.control-left {
  flex: 0 0 auto;
  z-index: 1;
}

.control-center {
  position: absolute;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 0;
}

.control-center .btn-play-large,
.control-center .btn-pause-large {
  transform: translateX(-50%);
}

.control-center .btn-stop-small {
  position: relative;
  right: 0.5rem;
}

.control-right {
  flex: 0 0 auto;
  z-index: 1;
}

/* 大きい再生/一時停止ボタン（真円） */
.btn-play-large,
.btn-pause-large {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 7rem;
  height: 7rem;
  padding: 0;
  font-size: 3.5rem;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.btn-play-large:hover:not(:disabled) {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
  transform: translateX(-50%) translateY(-2px);
}

.btn-play-large:active:not(:disabled) {
  transform: translateX(-50%) translateY(0);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

/* 小さい停止ボタン */
.btn-stop-small {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  padding: 0;
  font-size: 1.25rem;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-transport {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  padding: 0;
  font-size: 1.5rem;
  border: none;
  border-radius: 0.5rem;
  background-color: #f3f4f6;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-transport:hover:not(:disabled) {
  background-color: #e5e7eb;
  color: #1f2937;
}

.btn-transport:disabled {
  background-color: #f9fafb;
  color: #d1d5db;
  cursor: not-allowed;
}

/* 大きいボタンの色 */
.btn-play-large {
  background-color: #3b82f6;
  color: white;
}

.btn-play-large:hover:not(:disabled) {
  background-color: #2563eb;
}

.btn-play-large:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-pause-large {
  background-color: #f59e0b;
  color: white;
}

.btn-pause-large:hover {
  background-color: #d97706;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
  transform: translateX(-50%) translateY(-2px);
}

.btn-pause-large:active {
  transform: translateX(-50%) translateY(0);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

/* 小さい停止ボタンの色 */
.btn-stop-small {
  background-color: #ef4444;
  color: white;
}

.btn-stop-small:hover:not(:disabled) {
  background-color: #dc2626;
}

.btn-stop-small:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

/* プログレスバー */
.progress-section {
  margin-bottom: 1.5rem;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background-color: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.progress-fill {
  height: 100%;
  background-color: #3b82f6;
  transition: width 0.3s;
}

.progress-time {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  color: #6b7280;
}

/* VUメーター */
.vu-meter {
  padding: 0.75rem 1rem;
  background-color: #1f2937;
  border-radius: 0.375rem;
  border: 1px solid #374151;
  margin-bottom: 1rem;
}

.vu-meter-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.75rem;
  font-weight: 600;
  color: #9ca3af;
  margin-bottom: 0.375rem;
}

.vu-meter-value {
  font-family: 'Courier New', monospace;
  color: #10b981;
  font-size: 0.75rem;
}

.vu-meter-container {
  width: 100%;
}

.vu-meter-scale {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.25rem;
  font-size: 0.6rem;
  color: #6b7280;
  font-weight: 500;
}

.scale-mark-zero {
  color: #fbbf24;
}

.scale-mark-red {
  color: #ef4444;
}

.vu-meter-bar {
  position: relative;
  width: 100%;
  height: 10px;
  background-color: #111827;
  border-radius: 0.25rem;
  overflow: hidden;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6);
}

.vu-meter-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    to right,
    #10b981 0%,
    #10b981 60%,
    #fbbf24 60%,
    #fbbf24 85%,
    #ef4444 85%,
    #ef4444 100%
  );
  opacity: 0.2;
}

.vu-meter-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: linear-gradient(
    to right,
    #10b981 0%,
    #10b981 60%,
    #fbbf24 60%,
    #fbbf24 85%,
    #ef4444 85%,
    #ef4444 100%
  );
  transition: width 0.05s ease-out;
  box-shadow: 0 0 20px currentColor;
}

.vu-meter-peak {
  position: absolute;
  top: 0;
  width: 2px;
  height: 100%;
  background-color: #ffffff;
  box-shadow: 0 0 6px #ffffff;
  transition: left 0.1s ease-out;
}

/* 楽曲統計 */
.track-stats {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid #374151;
}

.stats-title {
  font-size: 0.7rem;
  color: #9ca3af;
  margin-bottom: 0.5rem;
  text-align: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.stat-label {
  font-size: 0.65rem;
  color: #6b7280;
}

.stat-value {
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  color: #10b981;
  font-weight: 600;
}

.stat-avg {
  color: #fbbf24;
  font-size: 0.9rem;
}

/* 次の切り替え */
.next-change {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background-color: #eff6ff;
  border-radius: 0.5rem;
  border: 1px solid #bfdbfe;
  color: #1e40af;
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

/* バックグラウンド再生情報 */
.background-playback-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.875rem 1rem;
  background-color: #f0fdf4;
  border-radius: 0.5rem;
  border: 1px solid #bbf7d0;
}

.background-playback-info .info-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: #15803d;
}

.background-playback-info .mdi {
  font-size: 1rem;
  color: #16a34a;
}

.background-playback-info .info-text {
  font-weight: 500;
}

/* アプリインストール案内 */
.install-guide-section {
  display: none; /* デスクトップでは非表示 */
  flex-shrink: 0;
  padding: 1rem 1.5rem 0 1.5rem;
  background-color: white;
  border-bottom: 1px solid #e5e7eb;
}

.install-guide {
  max-width: 800px;
  margin: 0 auto 1rem auto;
  background-color: #fef3c7;
  border-radius: 0.5rem;
  border: 1px solid #fde68a;
  overflow: hidden;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.install-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.875rem 1.25rem;
  background-color: transparent;
  border: none;
  font-size: 0.9rem;
  font-weight: 600;
  color: #92400e;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
}

.install-toggle:hover {
  background-color: #fde68a;
}

.install-toggle .mdi:first-child {
  font-size: 1.125rem;
  color: #d97706;
}

.install-toggle .mdi:last-child {
  margin-left: auto;
  font-size: 1.25rem;
  color: #d97706;
  transition: transform 0.2s;
}

.install-toggle.expanded .mdi:last-child {
  transform: rotate(180deg);
}

.install-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 0 1.25rem 1rem 1.25rem;
  background-color: #fffbeb;
  border-top: 1px solid #fde68a;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.install-platform {
  background-color: white;
  padding: 1rem;
  border-radius: 0.375rem;
  border: 1px solid #e5e7eb;
}

.platform-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.platform-header .mdi {
  font-size: 1.125rem;
  color: #6b7280;
}

.install-steps {
  margin: 0;
  padding-left: 1.25rem;
  font-size: 0.8rem;
  color: #6b7280;
  line-height: 1.6;
}

.install-steps li {
  margin-bottom: 0.25rem;
}

.install-steps .mdi {
  font-size: 0.875rem;
  vertical-align: middle;
}

.install-note {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: #6b7280;
  margin: 0;
  padding: 0.75rem;
  background-color: #fef3c7;
  border-radius: 0.375rem;
  border: 1px solid #fde68a;
}

.install-note .mdi {
  font-size: 1rem;
  color: #d97706;
  flex-shrink: 0;
  margin-top: 0.125rem;
}

/* 空状態 */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  color: #9ca3af;
}

.empty-icon .mdi {
  font-size: 4rem;
}

.empty-text {
  font-size: 1.125rem;
  color: #6b7280;
}

/* レスポンシブ対応 */
@media (max-width: 768px) {
  /* スマホ画面でのみインストール案内を表示 */
  .install-guide-section {
    display: block;
  }

  .controls {
    min-height: 100px;
    gap: 1rem;
  }

  .btn-play-large,
  .btn-pause-large {
    width: 6rem;
    height: 6rem;
    font-size: 3rem;
  }

  .btn-transport {
    width: 2.5rem;
    height: 2.5rem;
    font-size: 1.25rem;
  }

  .btn-stop-small {
    width: 2.5rem;
    height: 2.5rem;
    font-size: 1rem;
  }

  .control-center .btn-stop-small {
    position: relative;
    right: 0.25rem;
  }

  .info-card {
    padding: 0.625rem 0.875rem;
  }

  .info-value {
    font-size: 1rem;
  }

  .install-guide-section {
    padding: 0.875rem 1rem 0 1rem;
  }

  .install-toggle {
    font-size: 0.85rem;
    padding: 0.75rem 1rem;
  }

  .install-section {
    padding: 0 1rem 0.875rem 1rem;
  }

  .install-platform {
    padding: 0.75rem;
  }

  .install-steps {
    font-size: 0.75rem;
  }

  .background-playback-info {
    padding: 0.75rem;
  }

  .background-playback-info .info-item {
    font-size: 0.75rem;
  }

  .vu-meter {
    padding: 0.625rem 0.875rem;
  }

  .vu-meter-bar {
    height: 9px;
  }
}

@media (max-width: 480px) {
  .controls {
    min-height: 90px;
    gap: 0.5rem;
  }

  .btn-play-large,
  .btn-pause-large {
    width: 5rem;
    height: 5rem;
    font-size: 2.5rem;
  }

  .btn-transport {
    width: 2rem;
    height: 2rem;
    font-size: 1rem;
  }

  .btn-stop-small {
    width: 2rem;
    height: 2rem;
    font-size: 0.875rem;
  }

  .control-center .btn-stop-small {
    position: relative;
    right: 0.125rem;
  }

  .set-selector {
    padding: 1rem;
  }

  .playback-info {
    gap: 0.5rem;
  }

  .info-card {
    padding: 0.5rem 0.75rem;
  }

  .install-guide-section {
    padding: 0.75rem 0.75rem 0 0.75rem;
  }

  .install-toggle {
    font-size: 0.8rem;
    padding: 0.625rem 0.75rem;
  }

  .install-section {
    padding: 0 0.75rem 0.625rem 0.75rem;
  }

  .platform-header {
    font-size: 0.8rem;
  }

  .install-steps {
    font-size: 0.7rem;
    padding-left: 1rem;
  }

  .install-note {
    font-size: 0.7rem;
    padding: 0.5rem;
  }

  .background-playback-info {
    padding: 0.625rem;
  }

  .background-playback-info .info-item {
    font-size: 0.7rem;
  }

  .background-playback-info .mdi {
    font-size: 0.875rem;
  }

  .vu-meter {
    padding: 0.5rem 0.75rem;
  }

  .vu-meter-bar {
    height: 8px;
  }

  .vu-meter-scale {
    font-size: 0.55rem;
  }

  .vu-meter-label {
    font-size: 0.7rem;
  }

  .vu-meter-value {
    font-size: 0.7rem;
  }
}
</style>
