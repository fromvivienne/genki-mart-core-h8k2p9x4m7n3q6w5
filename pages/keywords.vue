<template>
  <div class="app-container">
    <!-- ヘッダー -->
    <div class="header">
      <div class="header-content">
        <NuxtLink to="/" class="back-button">
          <span class="mdi mdi-home"></span> ホーム
        </NuxtLink>
        <h1 class="header-title">
          <span class="mdi mdi-tag-text"></span> キーワード管理
        </h1>
      </div>
    </div>
    <!-- メインコンテンツ -->
    <div class="main-content">
      <!-- 入力セクション -->
      <div class="input-section">
        <div class="input-group">
          <input
            v-model="inputText"
            type="text"
            placeholder="キーワードを入力してください"
            class="keyword-input"
            @keyup.enter="addKeyword"
          />
          <button
            @click="addKeyword"
            :disabled="!inputText.trim()"
            class="add-button"
          >
            登録
          </button>
        </div>
      </div>
      <!-- キーワード表示エリア -->
      <div class="keywords-section">
        <h2 class="section-title">登録されたキーワード</h2>
        
        <!-- ローディング状態 -->
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p class="loading-text">キーワードを読み込み中...</p>
        </div>
        
        <!-- キーワード一覧 -->
        <div v-else class="keywords-grid">
          <div
            v-for="(keyword, index) in keywords"
            :key="index"
            :class="getKeywordColor(index)"
            class="keyword-tag"
            @click="removeKeyword(index)"
          >
            {{ keyword }}
            <span class="remove-icon">×</span>
          </div>
        </div>
        
        <!-- 空の状態 -->
        <div v-if="!loading && keywords.length === 0" class="empty-state">
          <div class="empty-icon">
            <span class="mdi mdi-tag-off"></span>
          </div>
          <p class="empty-text">まだキーワードが登録されていません</p>
          <p class="empty-subtext">上の入力欄からキーワードを追加してみましょう</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { collection, getDocs, addDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'
import { useFirebase } from '../composables/useFirebase'

const inputText = ref('')
const keywords = ref([])
const loading = ref(true)

const colorClasses = [
  'keyword-blue',
  'keyword-green',
  'keyword-purple',
  'keyword-pink',
  'keyword-yellow',
  'keyword-indigo',
  'keyword-red',
  'keyword-teal'
]

// キーワードを読み込み
const loadKeywords = async () => {
  try {
    loading.value = true
    const { firestore } = useFirebase()
    
    if (!firestore) {
      console.error('Firebaseが利用できません。環境変数を確認してください。')
      return
    }
    
    const keywordsRef = collection(firestore, 'keywords')
    const q = query(keywordsRef, orderBy('createdAt', 'desc'))
    const querySnapshot = await getDocs(q)
    
    const loadedKeywords = []
    querySnapshot.forEach((doc) => {
      const data = doc.data()
      loadedKeywords.push(data.text)
    })
    
    keywords.value = loadedKeywords
  } catch (error) {
    console.error('キーワードの読み込みに失敗しました:', error)
  } finally {
    loading.value = false
  }
}

// キーワードを追加
const addKeyword = async () => {
  const trimmedText = inputText.value.trim()
  if (trimmedText && !keywords.value.includes(trimmedText)) {
    try {
      const { firestore } = useFirebase()
      
      if (!firestore) {
        console.error('Firebaseが利用できません。環境変数を確認してください。')
        return
      }
      
      const keywordsRef = collection(firestore, 'keywords')
      await addDoc(keywordsRef, {
        text: trimmedText,
        createdAt: serverTimestamp()
      })
      
      keywords.value.unshift(trimmedText)
      inputText.value = ''
    } catch (error) {
      console.error('キーワードの追加に失敗しました:', error)
    }
  }
}

// キーワードを削除
const removeKeyword = async (index) => {
  const keywordToRemove = keywords.value[index]
  try {
    const { firestore } = useFirebase()
    
    if (!firestore) {
      console.error('Firebaseが利用できません。環境変数を確認してください。')
      return
    }
    
    const keywordsRef = collection(firestore, 'keywords')
    const q = query(keywordsRef, orderBy('createdAt', 'desc'))
    const querySnapshot = await getDocs(q)
    
    let docIndex = 0
    querySnapshot.forEach((doc) => {
      const data = doc.data()
      if (data.text === keywordToRemove && docIndex === index) {
        deleteDoc(doc.ref)
        return
      }
      docIndex++
    })
    
    keywords.value.splice(index, 1)
  } catch (error) {
    console.error('キーワードの削除に失敗しました:', error)
  }
}

const getKeywordColor = (index) => {
  return colorClasses[index % colorClasses.length]
}

onMounted(() => {
  loadKeywords()
})
</script>

<style scoped>
/* アプリ全体のコンテナ */
.app-container {
  min-height: 100vh;
  background-color: #f9fafb;
}

/* ヘッダー */
.header {
  background-color: white;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back-button {
  padding: 0.5rem 1rem;
  background-color: #f3f4f6;
  color: #374151;
  text-decoration: none;
  border-radius: 0.5rem;
  font-weight: 500;
  transition: background-color 0.2s;
}

.back-button:hover {
  background-color: #e5e7eb;
}

.header-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
}

/* メインコンテンツ */
.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

/* 入力セクション */
.input-section {
  margin-bottom: 2rem;
}

.input-group {
  display: flex;
  gap: 0.75rem;
}

.keyword-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  outline: none;
  transition: all 0.2s;
}

.keyword-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.add-button {
  padding: 0.75rem 1.5rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.add-button:hover {
  background-color: #2563eb;
}

.add-button:disabled {
  background-color: #d1d5db;
  cursor: not-allowed;
}

/* キーワードセクション */
.keywords-section {
  margin-bottom: 3rem;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.keywords-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.keyword-tag {
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
  cursor: pointer;
  display: flex;
  align-items: center;
  word-wrap: break-word;
  word-break: break-all;
  max-width: 100%;
  white-space: normal;
}

.keyword-tag:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.remove-icon {
  margin-left: 0.5rem;
  opacity: 0.6;
  transition: opacity 0.2s;
  font-weight: bold;
  font-size: 1.1rem;
  line-height: 1;
}

.keyword-tag:hover .remove-icon {
  opacity: 1;
}

/* キーワードカラー */
.keyword-blue {
  background-color: #dbeafe;
  color: #1e40af;
}

.keyword-green {
  background-color: #dcfce7;
  color: #166534;
}

.keyword-purple {
  background-color: #f3e8ff;
  color: #7c3aed;
}

.keyword-pink {
  background-color: #fce7f3;
  color: #be185d;
}

.keyword-yellow {
  background-color: #fef3c7;
  color: #a16207;
}

.keyword-indigo {
  background-color: #e0e7ff;
  color: #4338ca;
}

.keyword-red {
  background-color: #fee2e2;
  color: #dc2626;
}

.keyword-teal {
  background-color: #ccfbf1;
  color: #0f766e;
}

/* 空の状態 */
.empty-state {
  text-align: center;
  padding: 3rem 0;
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
  color: #6b7280;
  font-size: 1.125rem;
  margin-bottom: 0.5rem;
}

.empty-subtext {
  font-size: 0.875rem;
  color: #9ca3af;
}

/* ローディング状態 */
.loading-state {
  text-align: center;
  padding: 3rem 0;
}

.loading-spinner {
  width: 2rem;
  height: 2rem;
  border: 3px solid #e5e7eb;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

.loading-text {
  color: #6b7280;
  font-size: 0.875rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>

