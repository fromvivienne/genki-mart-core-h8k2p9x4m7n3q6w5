<template>
  <div class="manage-page">
    <!-- ヘッダー -->
    <div class="page-header">
      <h1 class="page-title">
        <span class="mdi mdi-cog"></span> 統合管理
      </h1>
      <div class="header-logo-wrapper">
        <img src="/images/genki_aka.jpg" alt="Genki Mart" class="header-logo" />
      </div>
    </div>

    <!-- セット選択エリア -->
    <div class="set-selector">
      <div class="set-select-group">
        <label class="select-label">セットを選択</label>
        <select v-model="selectedSetId" class="set-select" @change="onSetChange">
          <option value="">セットを選択してください</option>
          <option v-for="set in sets" :key="set.id" :value="set.id">
            {{ set.name }}
          </option>
        </select>
        <button @click.stop="showNewSetModal = true" class="btn-primary">
          <span class="mdi mdi-plus"></span> 新規セット作成
        </button>
        <button 
          v-if="selectedSetId" 
          @click.stop="openEditSetModal" 
          class="btn-secondary"
        >
          <span class="mdi mdi-cog"></span> セット設定
        </button>
        <button 
          v-if="selectedSetId" 
          @click.stop="deleteSet" 
          class="btn-delete"
          title="セットを削除"
        >
          <span class="mdi mdi-delete"></span>
        </button>
      </div>
    </div>

    <!-- メインコンテンツ -->
    <div class="main-grid">
      <!-- 左: プレイリスト管理 -->
      <div v-if="selectedSetId" class="playlist-panel">
        <div class="panel-header">
          <h3 class="panel-title">
            <span class="mdi mdi-playlist-music"></span> プレイリスト
          </h3>
          <button @click.stop="showNewPlaylistModal = true" class="btn-primary">
            <span class="mdi mdi-plus"></span> 新規プレイリスト作成
          </button>
        </div>

        <div class="playlist-content">
          <!-- 左: プレイリスト一覧 -->
          <div class="playlist-sidebar">
            <div class="playlist-list">
              <div
                v-for="playlist in sortedPlaylists"
                :key="playlist.id"
                :class="['playlist-item', { active: selectedPlaylistId === playlist.id }]"
                @click="selectPlaylist(playlist.id)"
              >
                <div class="playlist-info">
                  <span class="mdi mdi-music-note-multiple"></span>
                  <div class="playlist-text">
                    <span class="playlist-name">{{ playlist.name }}</span>
                    <div class="playlist-meta">
                      <span class="meta-item">
                        <span class="mdi mdi-music"></span>
                        {{ playlist.tracks?.length || 0 }}曲
                      </span>
                      <span class="meta-separator">•</span>
                      <span class="meta-item">
                        <span class="mdi mdi-timer-outline"></span>
                        {{ formatPlaylistDuration(playlist) }}
                      </span>
                      <span class="meta-separator">•</span>
                      <span class="meta-item">
                        <span class="mdi mdi-clock-outline"></span>
                        {{ playlist.startTime || '--:--' }}
                      </span>
                    </div>
                  </div>
                </div>
                <button 
                  @click.stop="deletePlaylist(playlist)" 
                  class="btn-delete-small"
                >
                  <span class="mdi mdi-delete"></span>
                </button>
              </div>
              
              <div v-if="sortedPlaylists.length === 0" class="empty-message-small">
                プレイリストがありません
              </div>
            </div>
          </div>

          <!-- 右: 選択されたプレイリストの楽曲 -->
          <div 
            v-if="selectedPlaylist"
            :class="['playlist-tracks', { 'playlist-drag-over': isDraggingToPlaylist }]"
          >
            <div class="tracks-header">
              <div class="tracks-title-group">
                <h4 class="tracks-title">{{ selectedPlaylist.name }}</h4>
                <div class="time-setting">
                  <label class="time-label">
                    <span class="mdi mdi-clock-outline"></span>
                    開始時間:
                  </label>
                  <div class="time-inputs">
                    <select 
                      v-model="startHour"
                      @change="updatePlaylistStartTimeFromSelects"
                      class="time-select"
                    >
                      <option value="">--</option>
                      <option value="00">00</option>
                      <option value="01">01</option>
                      <option value="02">02</option>
                      <option value="03">03</option>
                      <option value="04">04</option>
                      <option value="05">05</option>
                      <option value="06">06</option>
                      <option value="07">07</option>
                      <option value="08">08</option>
                      <option value="09">09</option>
                      <option value="10">10</option>
                      <option value="11">11</option>
                      <option value="12">12</option>
                      <option value="13">13</option>
                      <option value="14">14</option>
                      <option value="15">15</option>
                      <option value="16">16</option>
                      <option value="17">17</option>
                      <option value="18">18</option>
                      <option value="19">19</option>
                      <option value="20">20</option>
                      <option value="21">21</option>
                      <option value="22">22</option>
                      <option value="23">23</option>
                    </select>
                    <span class="time-separator">:</span>
                    <select 
                      v-model="startMinute"
                      @change="updatePlaylistStartTimeFromSelects"
                      class="time-select"
                    >
                      <option value="">--</option>
                      <option value="00">00</option>
                      <option value="15">15</option>
                      <option value="30">30</option>
                      <option value="45">45</option>
                    </select>
                  </div>
                </div>
              </div>
              <span class="tracks-duration">{{ formatTotalDuration(selectedPlaylist) }}</span>
            </div>
            
            <div 
              :class="['tracks-list', { 'drag-over': isDraggingToPlaylist }]"
              @dragover.prevent="onPlaylistDragOver"
              @drop="onDropToPlaylist"
              @dragleave="onPlaylistDragLeave"
            >
              <div
                v-for="(trackId, index) in selectedPlaylist.tracks"
                :key="`${trackId}-${index}`"
                class="track-row"
                draggable="true"
                @dragstart="onTrackDragStart($event, index)"
                @dragover.prevent
                @drop="onTrackDrop($event, index)"
                @dragend="onDragEnd"
              >
                <span class="mdi mdi-drag-vertical drag-handle"></span>
                <span class="track-order">{{ index + 1 }}</span>
                <span class="track-name">
                  {{ getTrackName(trackId) }}
                  <span v-if="getTrackById(trackId)?.isFixed" class="track-pin-icon">
                    <span class="mdi mdi-pin"></span>
                  </span>
                </span>
                <span v-if="getTrackById(trackId)?.artist" class="track-artist">
                  {{ getTrackById(trackId).artist }}
                </span>
                <button 
                  @click="removeFromPlaylist(index)" 
                  class="btn-remove"
                >
                  <span class="mdi mdi-close"></span>
                </button>
              </div>
              
              <div 
                v-if="!selectedPlaylist.tracks?.length" 
                class="empty-message"
                @dragover.prevent
                @drop="onDropToPlaylist"
              >
                右の楽曲ライブラリからドラッグ&ドロップで曲を追加
              </div>
            </div>
          </div>
          
          <div v-else class="playlist-tracks">
            <div class="empty-state-small">
              <p class="empty-text-small">プレイリストを選択してください</p>
            </div>
          </div>
        </div>
      </div>

      <!-- セット未選択時 -->
      <div v-else class="playlist-panel empty-panel">
        <div class="empty-state">
          <div class="empty-icon">
            <span class="mdi mdi-package-variant"></span>
          </div>
          <p class="empty-text">セットを選択または作成してください</p>
          <button @click.stop="showNewSetModal = true" class="btn-large">
            <span class="mdi mdi-plus"></span> 新規セット作成
          </button>
        </div>
      </div>

      <!-- 右: 楽曲ライブラリ -->
      <div class="tracks-panel">
        <div class="panel-header">
          <h3 class="panel-title">
            <span class="mdi mdi-album"></span> 楽曲ライブラリ
          </h3>
          <button @click.stop="showUploadModal = true" class="btn-primary">
            <span class="mdi mdi-plus"></span> 楽曲追加
          </button>
        </div>

        <!-- 検索・フィルター -->
        <div class="search-bar">
          <div class="search-input-group">
            <span class="mdi mdi-magnify search-icon"></span>
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="楽曲を検索..."
              class="search-input"
            />
          </div>
          <div class="filter-group">
            <label class="filter-checkbox">
              <input type="checkbox" v-model="showNormal" />
              <span>通常曲</span>
            </label>
            <label class="filter-checkbox">
              <input type="checkbox" v-model="showFixed" />
              <span>固定曲</span>
            </label>
            <label class="filter-checkbox filter-checkbox-right">
              <input type="checkbox" v-model="hideUsedTracks" />
              <span>使用中の楽曲を非表示</span>
            </label>
          </div>
        </div>

        <!-- 楽曲一覧 -->
        <div class="library-list">
          <div
            v-for="track in filteredTracks"
            :key="track.id"
            class="library-item"
            draggable="true"
            @dragstart="onDragStart($event, track)"
            @dragend="onDragEnd"
          >
            <div class="library-info">
              <span class="mdi mdi-drag-vertical drag-handle"></span>
              <span class="mdi mdi-music-note library-icon"></span>
              <div class="library-details">
                <div class="library-name">{{ track.title }}</div>
                <div class="library-meta">
                  {{ track.artist || '不明' }} · {{ formatDuration(track.duration) }}
                  <span v-if="track.isFixed" class="badge-fixed">
                    <span class="mdi mdi-pin"></span> 固定
                  </span>
                </div>
              </div>
            </div>
            <div class="library-actions">
              <button 
                @click="addToPlaylist(track.id)"
                :disabled="!selectedPlaylistId"
                class="btn-add"
                :title="selectedPlaylistId ? 'プレイリストに追加' : 'プレイリストを選択してください'"
              >
                <span class="mdi mdi-playlist-plus"></span>
              </button>
              <button @click="playPreview(track)" class="btn-play">
                <span class="mdi mdi-play"></span>
              </button>
              <button @click.stop="openEditTrackModal(track)" class="btn-edit">
                <span class="mdi mdi-pencil"></span>
              </button>
              <button @click="deleteTrack(track)" class="btn-delete">
                <span class="mdi mdi-delete"></span>
              </button>
            </div>
          </div>

          <div v-if="filteredTracks.length === 0" class="empty-message">
            {{ searchQuery ? '該当する楽曲が見つかりません' : '楽曲がありません' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 新規セット作成モーダル -->
    <div v-if="showNewSetModal" class="modal-overlay" @click.self="showNewSetModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>新規セット作成</h3>
          <button @click="showNewSetModal = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>セット名</label>
            <input v-model="newSetName" type="text" placeholder="例: 渋谷店" class="form-input" />
          </div>
          <div class="form-group">
            <label>説明</label>
            <textarea v-model="newSetDescription" placeholder="このセットの説明..." class="form-textarea"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="showNewSetModal = false" class="btn-secondary">キャンセル</button>
          <button @click="createSet" class="btn-primary">作成</button>
        </div>
      </div>
    </div>

    <!-- セット編集モーダル -->
    <div v-if="showEditSetModal" class="modal-overlay" @click.self="showEditSetModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>セット設定</h3>
          <button @click="showEditSetModal = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>セット名</label>
            <input v-model="editSetForm.name" type="text" class="form-input" />
          </div>
          <div class="form-group">
            <label>説明</label>
            <textarea v-model="editSetForm.description" placeholder="このセットの説明..." class="form-textarea"></textarea>
          </div>
          <div class="form-group">
            <label class="checkbox-label">
              <input v-model="editSetForm.isDefault" type="checkbox" />
              <span>デフォルトセットとして設定</span>
            </label>
            <p class="help-text">※ デフォルトセットは、ページを開いた際に自動的に選択されます</p>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="showEditSetModal = false" class="btn-secondary">キャンセル</button>
          <button @click="updateSet" class="btn-primary">保存</button>
        </div>
      </div>
    </div>

    <!-- 新規プレイリスト作成モーダル -->
    <div v-if="showNewPlaylistModal" class="modal-overlay" @click.self="showNewPlaylistModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>新規プレイリスト作成</h3>
          <button @click="showNewPlaylistModal = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>プレイリスト名</label>
            <input v-model="newPlaylistName" type="text" placeholder="例: 朝のBGM" class="form-input" />
          </div>
        </div>
        <div class="modal-footer">
          <button @click="showNewPlaylistModal = false" class="btn-secondary">キャンセル</button>
          <button @click="createPlaylist" class="btn-primary">作成</button>
        </div>
      </div>
    </div>

    <!-- 楽曲編集モーダル -->
    <div v-if="showEditTrackModal" class="modal-overlay" @click.self="showEditTrackModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>楽曲情報の編集</h3>
          <button @click="showEditTrackModal = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>曲名 *</label>
            <input v-model="editForm.title" type="text" class="form-input" />
          </div>
          <div class="form-group">
            <label>アーティスト</label>
            <input v-model="editForm.artist" type="text" class="form-input" placeholder="不明" />
          </div>
          <div class="form-group">
            <label>再生時間</label>
            <input :value="formatDuration(editForm.duration)" type="text" class="form-input" disabled />
          </div>
          <div class="form-group">
            <label class="checkbox-label">
              <input v-model="editForm.isFixed" type="checkbox" />
              <span>固定曲として登録</span>
            </label>
            <p class="help-text">※ 固定曲の変更は保存後に反映されます</p>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="showEditTrackModal = false" class="btn-secondary">キャンセル</button>
          <button @click="updateTrack" class="btn-primary">保存</button>
        </div>
      </div>
    </div>

    <!-- 楽曲アップロードモーダル (tracks.vueから流用) -->
    <div v-if="showUploadModal" class="modal-overlay" @click.self="closeUploadModal">
      <div class="modal-content modal-large" @click.stop>
        <div class="modal-header">
          <h3>楽曲のアップロード</h3>
          <button @click="closeUploadModal" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <!-- ファイル選択 -->
          <div v-if="!uploadForm.file" class="file-drop-zone">
            <input 
              type="file" 
              ref="fileInput"
              accept="audio/*"
              @change="onFileSelect"
              class="file-input"
            />
            <div class="drop-zone-content">
              <div class="drop-zone-icon">
                <span class="mdi mdi-music-note-plus"></span>
              </div>
              <p class="drop-zone-text">クリックして音楽ファイルを選択</p>
              <p class="drop-zone-subtext">MP3, WAV, AAC など</p>
            </div>
          </div>

          <!-- 楽曲情報入力 -->
          <div v-else class="upload-form">
            <div class="form-group">
              <label>曲名 *</label>
              <input v-model="uploadForm.title" type="text" class="form-input" />
            </div>
            <div class="form-group">
              <label>アーティスト</label>
              <input v-model="uploadForm.artist" type="text" class="form-input" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>再生時間</label>
                <input :value="formatDuration(uploadForm.duration)" type="text" class="form-input" disabled />
              </div>
              <div class="form-group">
                <label>ファイルサイズ</label>
                <input :value="formatFileSize(uploadForm.fileSize)" type="text" class="form-input" disabled />
              </div>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input v-model="uploadForm.isFixed" type="checkbox" />
                <span>固定曲として登録</span>
              </label>
            </div>

            <!-- アップロード進捗 -->
            <div v-if="uploading" class="upload-progress">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
              </div>
              <p class="progress-text">{{ uploadProgress }}% アップロード中...</p>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeUploadModal" class="btn-secondary" :disabled="uploading">
            キャンセル
          </button>
          <button 
            @click="confirmUpload" 
            class="btn-primary"
            :disabled="!uploadForm.title.trim() || uploading"
          >
            {{ uploading ? 'アップロード中...' : 'アップロード' }}
          </button>
        </div>
      </div>
    </div>

    <!-- オーディオプレイヤー -->
    <audio ref="audioPlayer" @ended="isPlaying = false"></audio>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { collection, getDocs, addDoc, deleteDoc, doc, query, orderBy, serverTimestamp, updateDoc, where } from 'firebase/firestore'
import { ref as storageRef, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { useFirebase } from '../../composables/useFirebase'
import { useToast } from '../../composables/useToast'
import { useConfirm } from '../../composables/useConfirm'

const toast = useToast()
const { confirm } = useConfirm()

// 状態管理
const sets = ref([])
const playlists = ref([])
const tracks = ref([])
const selectedSetId = ref('')
const selectedPlaylistId = ref('')
const playlistStartTime = ref('')
const startHour = ref('')
const startMinute = ref('')
const searchQuery = ref('')
const showNormal = ref(true)
const showFixed = ref(true)
const hideUsedTracks = ref(false)
const isPlaying = ref(false)
const audioPlayer = ref(null)

// ドラッグ&ドロップ状態
const draggedTrack = ref(null)
const draggedIndex = ref(null)
const isDragging = ref(false)
const isDraggingToPlaylist = ref(false)

// モーダル
const showNewSetModal = ref(false)
const showNewPlaylistModal = ref(false)
const showEditSetModal = ref(false)
const showUploadModal = ref(false)
const showEditTrackModal = ref(false)

// フォーム
const newSetName = ref('')
const newSetDescription = ref('')
const newPlaylistName = ref('')
const editSetForm = ref({
  id: '',
  name: '',
  description: '',
  isDefault: false
})
const editForm = ref({
  id: '',
  title: '',
  artist: '',
  duration: 0,
  isFixed: false
})

// アップロード
const uploading = ref(false)
const uploadProgress = ref(0)
const fileInput = ref(null)
const uploadForm = ref({
  file: null,
  title: '',
  artist: '',
  duration: 0,
  fileSize: 0,
  isFixed: false
})

// 計算プロパティ
const selectedSet = computed(() => sets.value.find(s => s.id === selectedSetId.value))
const selectedPlaylist = computed(() => playlists.value.find(p => p.id === selectedPlaylistId.value))

// プレイリストをソートして返す（開始時間順）
const sortedPlaylists = computed(() => {
  return [...playlists.value].sort((a, b) => {
    // 両方とも時間が設定されている場合
    if (a.startTime && b.startTime) {
      return a.startTime.localeCompare(b.startTime)
    }
    // aのみ時間が設定されている場合、aを先に
    if (a.startTime && !b.startTime) {
      return -1
    }
    // bのみ時間が設定されている場合、bを先に
    if (!a.startTime && b.startTime) {
      return 1
    }
    // 両方とも時間未設定の場合、作成日時順
    return 0
  })
})

const filteredTracks = computed(() => {
  let result = tracks.value

  // フィルター
  if (!showNormal.value && !showFixed.value) {
    return []
  }
  if (!showNormal.value) {
    result = result.filter(t => t.isFixed)
  }
  if (!showFixed.value) {
    result = result.filter(t => !t.isFixed)
  }

  // 検索
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(t => 
      t.title.toLowerCase().includes(q) || 
      (t.artist && t.artist.toLowerCase().includes(q))
    )
  }

  // 使用中の楽曲を非表示
  if (hideUsedTracks.value && selectedPlaylist.value) {
    const usedTrackIds = selectedPlaylist.value.tracks || []
    result = result.filter(t => !usedTrackIds.includes(t.id))
  }

  // ソート: 固定曲優先 → タイトル順
  result = result.sort((a, b) => {
    // 固定曲を先に
    if (a.isFixed && !b.isFixed) return -1
    if (!a.isFixed && b.isFixed) return 1
    
    // タイトル順（日本語対応）
    return a.title.localeCompare(b.title, 'ja')
  })

  return result
})

// データ読み込み
const loadSets = async () => {
  try {
    const { firestore } = useFirebase()
    const setsRef = collection(firestore, 'playlistSets')
    const q = query(setsRef, orderBy('createdAt', 'desc'))
    const querySnapshot = await getDocs(q)
    
    sets.value = []
    querySnapshot.forEach((doc) => {
      sets.value.push({ id: doc.id, ...doc.data() })
    })
  } catch (error) {
    console.error('セット読み込みエラー:', error)
    toast.error('セットの読み込みに失敗しました')
  }
}

const loadPlaylists = async () => {
  if (!selectedSetId.value) return
  
  try {
    const { firestore } = useFirebase()
    const playlistsRef = collection(firestore, 'playlists')
    const q = query(playlistsRef, where('setId', '==', selectedSetId.value), orderBy('createdAt', 'asc'))
    const querySnapshot = await getDocs(q)
    
    playlists.value = []
    querySnapshot.forEach((doc) => {
      playlists.value.push({ id: doc.id, ...doc.data() })
    })
    
    // ソートは sortedPlaylists computed で自動的に行われる
  } catch (error) {
    console.error('プレイリスト読み込みエラー:', error)
    toast.error('プレイリストの読み込みに失敗しました')
  }
}

const loadTracks = async () => {
  try {
    const { firestore } = useFirebase()
    const tracksRef = collection(firestore, 'tracks')
    const q = query(tracksRef, orderBy('uploadedAt', 'desc'))
    const querySnapshot = await getDocs(q)
    
    tracks.value = []
    querySnapshot.forEach((doc) => {
      tracks.value.push({ id: doc.id, ...doc.data() })
    })
  } catch (error) {
    console.error('楽曲読み込みエラー:', error)
    toast.error('楽曲の読み込みに失敗しました')
  }
}

// セット操作
const createSet = async () => {
  if (!newSetName.value.trim()) {
    toast.warning('セット名を入力してください')
    return
  }

  try {
    const { firestore } = useFirebase()
    
    // 既存のセットがない場合は自動的にデフォルトに設定
    const isFirstSet = sets.value.length === 0
    
    const docRef = await addDoc(collection(firestore, 'playlistSets'), {
      name: newSetName.value.trim(),
      description: newSetDescription.value.trim() || null,
      isDefault: isFirstSet,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })

    toast.success('セットを作成しました')
    newSetName.value = ''
    newSetDescription.value = ''
    showNewSetModal.value = false
    
    await loadSets()
    selectedSetId.value = docRef.id
    await loadPlaylists()
  } catch (error) {
    console.error('セット作成エラー:', error)
    toast.error('セットの作成に失敗しました')
  }
}

const openEditSetModal = () => {
  const set = selectedSet.value
  if (!set) return
  
  editSetForm.value = {
    id: set.id,
    name: set.name,
    description: set.description || '',
    isDefault: set.isDefault || false
  }
  showEditSetModal.value = true
}

const updateSet = async () => {
  if (!editSetForm.value.name.trim()) {
    toast.warning('セット名を入力してください')
    return
  }

  try {
    const { firestore } = useFirebase()
    
    // デフォルトに設定する場合、他のセットのデフォルトを解除
    if (editSetForm.value.isDefault) {
      const otherSets = sets.value.filter(s => s.id !== editSetForm.value.id)
      for (const set of otherSets) {
        if (set.isDefault) {
          await updateDoc(doc(firestore, 'playlistSets', set.id), {
            isDefault: false,
            updatedAt: serverTimestamp()
          })
        }
      }
    }
    
    await updateDoc(doc(firestore, 'playlistSets', editSetForm.value.id), {
      name: editSetForm.value.name.trim(),
      description: editSetForm.value.description.trim() || null,
      isDefault: editSetForm.value.isDefault,
      updatedAt: serverTimestamp()
    })

    toast.success('セット情報を更新しました')
    showEditSetModal.value = false
    await loadSets()
  } catch (error) {
    console.error('セット更新エラー:', error)
    toast.error('セット情報の更新に失敗しました')
  }
}

const deleteSet = async () => {
  const set = selectedSet.value
  if (!set) return
  
  // 紐づくプレイリストの数を確認
  const relatedPlaylists = playlists.value.filter(p => p.setId === set.id)
  
  let message = `「${set.name}」を削除しますか？`
  if (relatedPlaylists.length > 0) {
    message = `「${set.name}」を削除しますか？<br><br><strong>このセットに含まれる${relatedPlaylists.length}個のプレイリストも削除されます。</strong>`
  }
  
  const confirmed = await confirm(message, 'セットの削除', {
    confirmText: '削除',
    cancelText: 'キャンセル',
    type: 'danger'
  })
  
  if (!confirmed) return

  try {
    const { firestore } = useFirebase()
    
    // 紐づくプレイリストをすべて削除
    for (const playlist of relatedPlaylists) {
      await deleteDoc(doc(firestore, 'playlists', playlist.id))
    }
    
    // セットを削除
    await deleteDoc(doc(firestore, 'playlistSets', set.id))
    
    toast.success('セットを削除しました')
    selectedSetId.value = ''
    selectedPlaylistId.value = ''
    playlists.value = []
    await loadSets()
  } catch (error) {
    console.error('セット削除エラー:', error)
    toast.error('セットの削除に失敗しました')
  }
}

const onSetChange = async () => {
  selectedPlaylistId.value = ''
  await loadPlaylists()
  
  // 最初のプレイリスト（ソート後）を自動選択
  if (sortedPlaylists.value.length > 0) {
    selectPlaylist(sortedPlaylists.value[0].id)
  }
}

// プレイリスト操作
const createPlaylist = async () => {
  if (!newPlaylistName.value.trim()) {
    toast.warning('プレイリスト名を入力してください')
    return
  }

  try {
    const { firestore } = useFirebase()
    const docRef = await addDoc(collection(firestore, 'playlists'), {
      name: newPlaylistName.value.trim(),
      setId: selectedSetId.value,
      tracks: [],
      startTime: '', // 開始時間（デフォルトは空）
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })

    toast.success('プレイリストを作成しました')
    newPlaylistName.value = ''
    showNewPlaylistModal.value = false
    await loadPlaylists()
    
    // 作成したプレイリストを自動選択
    selectPlaylist(docRef.id)
  } catch (error) {
    console.error('プレイリスト作成エラー:', error)
    toast.error('プレイリストの作成に失敗しました')
  }
}

const selectPlaylist = (playlistId) => {
  selectedPlaylistId.value = playlistId
  
  // 選択されたプレイリストの開始時間を取得
  const playlist = playlists.value.find(p => p.id === playlistId)
  if (playlist && playlist.startTime) {
    playlistStartTime.value = playlist.startTime
    // HH:MM形式から時間と分を分割
    const [hour, minute] = playlist.startTime.split(':')
    startHour.value = hour || ''
    startMinute.value = minute || ''
  } else {
    playlistStartTime.value = ''
    startHour.value = ''
    startMinute.value = ''
  }
}

const updatePlaylistStartTimeFromSelects = async () => {
  if (!selectedPlaylistId.value) return
  
  // 時間または分が未選択の場合は空文字に
  if (!startHour.value || !startMinute.value) {
    playlistStartTime.value = ''
  } else {
    playlistStartTime.value = `${startHour.value}:${startMinute.value}`
  }

  try {
    const { firestore } = useFirebase()
    await updateDoc(doc(firestore, 'playlists', selectedPlaylistId.value), {
      startTime: playlistStartTime.value,
      updatedAt: serverTimestamp()
    })

    // ローカルの状態も更新
    const playlist = playlists.value.find(p => p.id === selectedPlaylistId.value)
    if (playlist) {
      playlist.startTime = playlistStartTime.value
    }

    if (playlistStartTime.value) {
      toast.success(`開始時間を ${playlistStartTime.value} に設定しました`)
    } else {
      toast.success('開始時間をクリアしました')
    }
  } catch (error) {
    console.error('時間設定エラー:', error)
    toast.error('開始時間の設定に失敗しました')
  }
}

const deletePlaylist = async (playlist) => {
  const message = `「${playlist.name}」を削除しますか？<br><br>プレイリストに登録されている楽曲情報も削除されます。`
  
  const confirmed = await confirm(message, 'プレイリストの削除', {
    confirmText: '削除',
    cancelText: 'キャンセル',
    type: 'danger'
  })
  
  if (!confirmed) return

  try {
    const { firestore } = useFirebase()
    await deleteDoc(doc(firestore, 'playlists', playlist.id))
    toast.success('プレイリストを削除しました')
    
    if (selectedPlaylistId.value === playlist.id) {
      selectedPlaylistId.value = ''
    }
    await loadPlaylists()
  } catch (error) {
    console.error('プレイリスト削除エラー:', error)
    toast.error('プレイリストの削除に失敗しました')
  }
}

const addToPlaylist = async (trackId, showToast = true) => {
  if (!selectedPlaylistId.value) return

  try {
    const playlist = selectedPlaylist.value
    const track = tracks.value.find(t => t.id === trackId)
    
    // 固定曲以外の場合のみ重複チェック
    if (!track?.isFixed && playlist.tracks && playlist.tracks.includes(trackId)) {
      if (showToast) {
        toast.warning('この曲は既にプレイリストに追加されています')
      }
      return
    }
    
    const newTracks = [...(playlist.tracks || []), trackId]
    
    const { firestore } = useFirebase()
    await updateDoc(doc(firestore, 'playlists', playlist.id), {
      tracks: newTracks,
      updatedAt: serverTimestamp()
    })

    if (showToast) {
      toast.success('プレイリストに追加しました')
    }
    await loadPlaylists()
  } catch (error) {
    console.error('追加エラー:', error)
    toast.error('プレイリストへの追加に失敗しました')
  }
}

const removeFromPlaylist = async (index, showToast = true) => {
  try {
    const playlist = selectedPlaylist.value
    const newTracks = [...playlist.tracks]
    newTracks.splice(index, 1)
    
    const { firestore } = useFirebase()
    await updateDoc(doc(firestore, 'playlists', playlist.id), {
      tracks: newTracks,
      updatedAt: serverTimestamp()
    })

    if (showToast) {
      toast.success('プレイリストから削除しました')
    }
    await loadPlaylists()
  } catch (error) {
    console.error('削除エラー:', error)
    toast.error('プレイリストからの削除に失敗しました')
  }
}

// ドラッグ&ドロップ: 楽曲ライブラリから
const onDragStart = (event, track) => {
  draggedTrack.value = track
  draggedIndex.value = null
  isDragging.value = true
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData('text/plain', track.id)
}

const onDragEnd = () => {
  draggedTrack.value = null
  draggedIndex.value = null
  isDragging.value = false
  isDraggingToPlaylist.value = false
}

const onPlaylistDragOver = (event) => {
  event.preventDefault()
  event.dataTransfer.dropEffect = draggedIndex.value !== null ? 'move' : 'copy'
  isDraggingToPlaylist.value = true
}

const onPlaylistDragLeave = (event) => {
  // プレイリストエリアから出た時
  if (event.target.classList.contains('playlist-tracks')) {
    isDraggingToPlaylist.value = false
  }
}

const onDropToPlaylist = async (event) => {
  event.preventDefault()
  
  if (!selectedPlaylistId.value) {
    toast.warning('プレイリストを選択してください')
    return
  }
  
  // 楽曲ライブラリからのドラッグのみ処理
  if (draggedTrack.value && draggedIndex.value === null) {
    await addToPlaylist(draggedTrack.value.id, true)
  }
  
  onDragEnd()
}

// ドラッグ&ドロップ: プレイリスト内での並び替え
const onTrackDragStart = (event, index) => {
  draggedIndex.value = index
  draggedTrack.value = null  // ライブラリからのドラッグではないことを明示
  isDragging.value = true
  event.dataTransfer.effectAllowed = 'move'
}

const onTrackDragOver = (event, index) => {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
}

const onTrackDrop = async (event, dropIndex) => {
  // 楽曲ライブラリからのドラッグの場合は、親の onDropToPlaylist に任せる
  if (draggedIndex.value === null) {
    return  // event.preventDefault() も event.stopPropagation() もしない
  }
  
  // 同じ位置へのドロップは無視
  if (draggedIndex.value === dropIndex) {
    event.preventDefault()
    event.stopPropagation()
    onDragEnd()
    return
  }
  
  // プレイリスト内の並び替え
  event.preventDefault()
  event.stopPropagation()
  
  try {
    const playlist = selectedPlaylist.value
    const newTracks = [...playlist.tracks]
    
    // 配列の要素を移動
    const [movedTrack] = newTracks.splice(draggedIndex.value, 1)
    newTracks.splice(dropIndex, 0, movedTrack)
    
    const { firestore } = useFirebase()
    await updateDoc(doc(firestore, 'playlists', playlist.id), {
      tracks: newTracks,
      updatedAt: serverTimestamp()
    })
    
    await loadPlaylists()
    toast.success('曲の順序を変更しました')
  } catch (error) {
    console.error('並び替えエラー:', error)
    toast.error('曲の順序変更に失敗しました')
  }
  
  onDragEnd()
}

// 楽曲操作
const openEditTrackModal = (track) => {
  editForm.value = {
    id: track.id,
    title: track.title,
    artist: track.artist || '',
    duration: track.duration,
    isFixed: track.isFixed
  }
  showEditTrackModal.value = true
}

const updateTrack = async () => {
  if (!editForm.value.title.trim()) {
    toast.warning('曲名を入力してください')
    return
  }

  try {
    const { firestore } = useFirebase()
    await updateDoc(doc(firestore, 'tracks', editForm.value.id), {
      title: editForm.value.title.trim(),
      artist: editForm.value.artist.trim() || null,
      isFixed: editForm.value.isFixed,
      updatedAt: serverTimestamp()
    })

    toast.success('楽曲情報を更新しました')
    showEditTrackModal.value = false
    await loadTracks()
  } catch (error) {
    console.error('更新エラー:', error)
    toast.error('楽曲情報の更新に失敗しました')
  }
}

const playPreview = (track) => {
  if (!audioPlayer.value) return
  
  if (isPlaying.value && audioPlayer.value.src === track.fileUrl) {
    audioPlayer.value.pause()
    isPlaying.value = false
  } else {
    audioPlayer.value.src = track.fileUrl
    audioPlayer.value.play()
    isPlaying.value = true
  }
}

const deleteTrack = async (track) => {
  // プレイリストで使用されているかチェック
  const usedInPlaylists = playlists.value.filter(playlist => 
    playlist.tracks?.includes(track.id)
  )
  
  let message = `「${track.title}」を削除しますか？`
  if (usedInPlaylists.length > 0) {
    const playlistNames = usedInPlaylists.map(p => p.name).join('、')
    message = `「${track.title}」を削除しますか？<br><br><strong>この楽曲は以下のプレイリストで使用されています：</strong><br>${playlistNames}<br><br>プレイリストからも削除されます。`
  }
  
  const confirmed = await confirm(message, '楽曲の削除', {
    confirmText: '削除',
    cancelText: 'キャンセル',
    type: 'danger'
  })
  
  if (!confirmed) return

  try {
    const { firestore, storage } = useFirebase()
    
    // Firestoreから楽曲を削除
    await deleteDoc(doc(firestore, 'tracks', track.id))
    
    // Storageからファイルを削除
    try {
      const fileRef = storageRef(storage, track.filePath)
      await deleteObject(fileRef)
    } catch (error) {
      console.warn('Storage削除失敗:', error)
    }

    // プレイリストから楽曲を削除
    if (usedInPlaylists.length > 0) {
      for (const playlist of usedInPlaylists) {
        const newTracks = playlist.tracks.filter(id => id !== track.id)
        await updateDoc(doc(firestore, 'playlists', playlist.id), {
          tracks: newTracks,
          updatedAt: serverTimestamp()
        })
      }
    }

    toast.success('楽曲を削除しました')
    await loadTracks()
    await loadPlaylists() // プレイリストも再読み込み
  } catch (error) {
    console.error('削除エラー:', error)
    toast.error('削除に失敗しました')
  }
}

// アップロード処理
const onFileSelect = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  try {
    if (!file.type.startsWith('audio/')) {
      toast.warning('音楽ファイルを選択してください')
      return
    }
    
    const duration = await getAudioDuration(file)
    const fileName = file.name.replace(/\.[^/.]+$/, '')
    
    uploadForm.value = {
      file: file,
      title: fileName,
      artist: '',
      duration: duration,
      fileSize: file.size,
      isFixed: false
    }
  } catch (error) {
    console.error('ファイル読み込みエラー:', error)
    toast.error('音楽ファイルの読み込みに失敗しました')
  }
}

const getAudioDuration = (file) => {
  return new Promise((resolve, reject) => {
    const audio = new Audio()
    const objectUrl = URL.createObjectURL(file)
    
    audio.addEventListener('loadedmetadata', () => {
      URL.revokeObjectURL(objectUrl)
      resolve(audio.duration)
    })
    
    audio.addEventListener('error', () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('音声ファイルの読み込みに失敗しました'))
    })
    
    audio.src = objectUrl
  })
}

const confirmUpload = async () => {
  if (!uploadForm.value.title.trim() || !uploadForm.value.file) {
    toast.warning('曲名を入力してください')
    return
  }
  
  try {
    uploading.value = true
    uploadProgress.value = 0
    
    const { firestore, storage } = useFirebase()
    
    const folder = uploadForm.value.isFixed ? 'music/fixed' : 'music/tracks'
    const fileName = `${Date.now()}_${uploadForm.value.file.name}`
    const filePath = `${folder}/${fileName}`
    
    const fileRef = storageRef(storage, filePath)
    const uploadTask = uploadBytesResumable(fileRef, uploadForm.value.file)
    
    await new Promise((resolve, reject) => {
      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          uploadProgress.value = Math.round(progress)
        },
        (error) => reject(error),
        () => resolve()
      )
    })
    
    const downloadURL = await getDownloadURL(fileRef)
    
    await addDoc(collection(firestore, 'tracks'), {
      title: uploadForm.value.title.trim(),
      artist: uploadForm.value.artist.trim() || null,
      duration: uploadForm.value.duration,
      fileUrl: downloadURL,
      filePath: filePath,
      fileSize: uploadForm.value.fileSize,
      isFixed: uploadForm.value.isFixed,
      uploadedAt: serverTimestamp()
    })
    
    toast.success('アップロードが完了しました！')
    
    resetUploadForm()
    showUploadModal.value = false
    await loadTracks()
    
  } catch (error) {
    console.error('アップロードエラー:', error)
    toast.error(`アップロードに失敗しました: ${error.message}`)
  } finally {
    uploading.value = false
    uploadProgress.value = 0
  }
}

const resetUploadForm = () => {
  uploadForm.value = {
    file: null,
    title: '',
    artist: '',
    duration: 0,
    fileSize: 0,
    isFixed: false
  }
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const closeUploadModal = () => {
  if (!uploading.value) {
    showUploadModal.value = false
    resetUploadForm()
  }
}

// ヘルパー関数
const getTrackById = (trackId) => {
  return tracks.value.find(t => t.id === trackId)
}

const getTrackName = (trackId) => {
  const track = getTrackById(trackId)
  return track ? track.title : '不明な楽曲'
}

const formatDuration = (seconds) => {
  if (!seconds) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const formatTotalDuration = (playlist) => {
  if (!playlist.tracks?.length) return '0:00'
  
  let total = 0
  playlist.tracks.forEach(trackId => {
    const track = tracks.value.find(t => t.id === trackId)
    if (track) total += track.duration
  })
  
  return formatDuration(total)
}

const formatPlaylistDuration = (playlist) => {
  if (!playlist.tracks?.length) return '0分'
  
  let total = 0
  playlist.tracks.forEach(trackId => {
    const track = tracks.value.find(t => t.id === trackId)
    if (track) total += track.duration
  })
  
  const minutes = Math.floor(total / 60)
  return `${minutes}分`
}

const formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  const mb = bytes / (1024 * 1024)
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(1)} KB`
}

// 初期化
onMounted(async () => {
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
      
      // 最初のプレイリスト（ソート後）を自動選択
      if (sortedPlaylists.value.length > 0) {
        selectPlaylist(sortedPlaylists.value[0].id)
      }
    }
  }
})
</script>

<style scoped>
/* 基本レイアウト */
.manage-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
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

/* セット選択エリア */
.set-selector {
  flex-shrink: 0;
  padding: 1rem 1.5rem;
  background-color: white;
  border-bottom: 1px solid #e5e7eb;
}

.set-select-group {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.select-label {
  font-weight: 600;
  color: #374151;
}

.set-select {
  flex: 1;
  min-width: 200px;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s;
}

.set-select:focus {
  border-color: #3b82f6;
}

/* メイングリッド */
.main-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  padding: 1.5rem;
  overflow: hidden;
  min-height: 0;
}

/* パネル共通 */
.playlist-panel,
.tracks-panel {
  background-color: white;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.panel-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* プレイリストパネル */
.playlist-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.playlist-sidebar {
  width: 280px;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
}

.playlist-list {
  padding: 0.5rem;
  overflow-y: auto;
  flex: 1;
}

.playlist-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 0.25rem;
}

.playlist-item:hover {
  background-color: #f3f4f6;
}

.playlist-item.active {
  background-color: #dbeafe;
  color: #1e40af;
}

.playlist-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
  min-width: 0;
}

.playlist-text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  flex: 1;
  min-width: 0;
}

.playlist-name {
  font-weight: 500;
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 0.25rem;
}

.playlist-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.7rem;
  color: #6b7280;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.meta-item .mdi {
  font-size: 0.85rem;
}

.meta-separator {
  color: #d1d5db;
  font-weight: bold;
}

.playlist-count {
  font-size: 0.75rem;
  color: #6b7280;
}

.playlist-tracks {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  transition: all 0.2s;
}


.tracks-header {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #e5e7eb;
  flex-shrink: 0;
}

.tracks-title-group {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.tracks-title {
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.time-setting {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.time-label {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
}

.time-inputs {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.time-select {
  padding: 0.375rem 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  color: #1f2937;
  background-color: white;
  transition: all 0.2s;
  cursor: pointer;
  min-width: 60px;
}

.time-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.time-select:hover {
  border-color: #9ca3af;
}

.time-separator {
  font-size: 1rem;
  font-weight: 600;
  color: #6b7280;
}

.tracks-duration {
  font-size: 0.875rem;
  color: #6b7280;
}

.tracks-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
  min-height: 300px;
  padding: 0.5rem;
}

.tracks-list.drag-over {
  background-color: #eff6ff;
  border: 2px dashed #3b82f6;
}

.track-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: 0.375rem;
  background-color: #f9fafb;
  transition: all 0.2s;
  cursor: grab;
  border: 1px solid transparent;
}

.track-row:active {
  cursor: grabbing;
}

.track-row:hover {
  background-color: #e5e7eb;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-color: #d1d5db;
}

.track-order {
  font-weight: 600;
  color: #6b7280;
  width: 2rem;
  text-align: center;
}

.track-name {
  flex: 1;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.track-pin-icon {
  padding: 0.125rem 0.5rem;
  background-color: #fef3c7;
  color: #a16207;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.track-artist {
  font-size: 0.875rem;
  color: #6b7280;
  margin-left: auto;
  margin-right: 0.5rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}

/* 楽曲ライブラリ */
.search-bar {
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.search-input-group {
  position: relative;
  margin-bottom: 0.75rem;
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #3b82f6;
}

.filter-group {
  display: flex;
  gap: 1rem;
}

.filter-checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  user-select: none;
}

.filter-checkbox input[type="checkbox"] {
  width: 1.25rem;
  height: 1.25rem;
  cursor: pointer;
  accent-color: #3b82f6;
  flex-shrink: 0;
}

.filter-checkbox-right {
  margin-left: auto;
}

.library-list {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.library-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  border-radius: 0.5rem;
  background-color: #f9fafb;
  transition: all 0.2s;
  cursor: grab;
  border: 1px solid transparent;
}

.library-item:active {
  cursor: grabbing;
}

.library-item:hover {
  background-color: #f3f4f6;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-color: #d1d5db;
}

.library-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
  min-width: 0;
}

.drag-handle {
  font-size: 1.25rem;
  color: #9ca3af;
  cursor: grab;
}

.drag-handle:active {
  cursor: grabbing;
}

.library-icon {
  font-size: 1.5rem;
  color: #3b82f6;
}

.library-details {
  flex: 1;
  min-width: 0;
}

.library-name {
  font-weight: 500;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.library-meta {
  font-size: 0.875rem;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.library-actions {
  display: flex;
  gap: 0.5rem;
}

.badge-fixed {
  padding: 0.125rem 0.5rem;
  background-color: #fef3c7;
  color: #a16207;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

/* ボタン */
.btn-primary,
.btn-secondary,
.btn-icon,
.btn-add,
.btn-play,
.btn-edit,
.btn-delete,
.btn-delete-small,
.btn-remove,
.btn-large {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-secondary {
  background-color: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover {
  background-color: #e5e7eb;
}

.btn-icon {
  padding: 0.5rem;
  background-color: #3b82f6;
  color: white;
}

.btn-icon:hover {
  background-color: #2563eb;
}

.btn-add {
  background-color: #10b981;
  color: white;
  padding: 0.375rem 0.75rem;
}

.btn-add:hover:not(:disabled) {
  background-color: #059669;
}

.btn-add:disabled {
  background-color: #d1d5db;
  cursor: not-allowed;
}

.btn-play {
  background-color: #f3f4f6;
  color: #374151;
  padding: 0.375rem 0.75rem;
}

.btn-play:hover {
  background-color: #e5e7eb;
}

.btn-edit {
  background-color: #fef3c7;
  color: #a16207;
  padding: 0.375rem 0.75rem;
}

.btn-edit:hover {
  background-color: #fde68a;
}

.btn-delete,
.btn-delete-small {
  background-color: #fee2e2;
  color: #dc2626;
  padding: 0.375rem 0.75rem;
}

.btn-delete:hover,
.btn-delete-small:hover {
  background-color: #fecaca;
}

.btn-remove {
  background-color: transparent;
  color: #6b7280;
  padding: 0.25rem;
}

.btn-remove:hover {
  color: #dc2626;
}

.btn-large {
  padding: 0.75rem 1.5rem;
  background-color: #3b82f6;
  color: white;
  font-size: 1rem;
}

.btn-large:hover {
  background-color: #2563eb;
}

/* 空の状態 */
.empty-panel {
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state {
  text-align: center;
  padding: 2rem;
}

.empty-icon {
  font-size: 6rem;
  color: #9ca3af;
  margin-bottom: 1.5rem;
}

.empty-text {
  font-size: 1.125rem;
  color: #6b7280;
  margin-bottom: 2rem;
}

.empty-message {
  text-align: center;
  padding: 2rem;
  color: #9ca3af;
  font-size: 0.875rem;
}

.empty-message-small {
  text-align: center;
  padding: 1rem;
  color: #9ca3af;
  font-size: 0.75rem;
}

.empty-state-small {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 2rem;
}

.empty-text-small {
  color: #9ca3af;
  font-size: 0.875rem;
}

/* モーダル */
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
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-large {
  max-width: 600px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-close {
  font-size: 2rem;
  color: #6b7280;
  background: none;
  border: none;
  cursor: pointer;
  line-height: 1;
}

.modal-close:hover {
  color: #1f2937;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

/* フォーム */
.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  outline: none;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  border-color: #3b82f6;
}

.form-textarea {
  min-height: 100px;
  resize: vertical;
}

.form-input:disabled {
  background-color: #f9fafb;
  color: #6b7280;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  padding: 0.75rem 0;
}

.checkbox-label input[type="checkbox"] {
  width: 1.25rem;
  height: 1.25rem;
  margin: 0;
  margin-right: 0.75rem;
  cursor: pointer;
  accent-color: #3b82f6;
  flex-shrink: 0;
  vertical-align: middle;
}

.checkbox-label span {
  line-height: 1.25rem;
  vertical-align: middle;
}

.help-text {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
}

/* ファイルドロップゾーン */
.file-drop-zone {
  position: relative;
  border: 2px dashed #d1d5db;
  border-radius: 0.5rem;
  padding: 3rem 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.file-drop-zone:hover {
  border-color: #3b82f6;
  background-color: #f9fafb;
}

.file-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.drop-zone-content {
  pointer-events: none;
}

.drop-zone-icon {
  font-size: 4rem;
  color: #3b82f6;
  margin-bottom: 1rem;
}

.drop-zone-text {
  font-size: 1.125rem;
  color: #374151;
  margin-bottom: 0.5rem;
}

.drop-zone-subtext {
  font-size: 0.875rem;
  color: #9ca3af;
}

/* アップロード進捗 */
.upload-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.upload-progress {
  padding: 1rem;
  background-color: #f9fafb;
  border-radius: 0.5rem;
}

.progress-bar {
  width: 100%;
  height: 0.5rem;
  background-color: #e5e7eb;
  border-radius: 0.25rem;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.progress-fill {
  height: 100%;
  background-color: #3b82f6;
  transition: width 0.3s;
}

.progress-text {
  text-align: center;
  font-size: 0.875rem;
  color: #6b7280;
}

/* レスポンシブ */
@media (max-width: 1024px) {
  .main-grid {
    grid-template-columns: 1fr;
  }
  
  .playlist-panel,
  .tracks-panel {
    height: auto;
    min-height: 400px;
  }
}
</style>

