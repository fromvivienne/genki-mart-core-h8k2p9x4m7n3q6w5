import { ref, computed } from 'vue'
import type { Ref } from 'vue'

export interface Product {
  id: string
  barcode: string
  name: string
  name2: string
  description: string
  className: string
  salesPrice: number
  unitName: string
  enabled: boolean
  createdAt?: string
  updatedAt?: string
}

// グローバルキャッシュ
let productsCache: Product[] | null = null
let cacheTimestamp: number | null = null
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24時間

export const useProduct = () => {
  const products = ref<Product[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // カテゴリーリストを取得
  const categories = computed(() => {
    const cats = new Set<string>()
    products.value.forEach(p => {
      if (p.className) cats.add(p.className)
    })
    return ['すべて', ...Array.from(cats).sort()]
  })

  // ローカルストレージからキャッシュを読み込む
  const loadFromLocalStorage = () => {
    try {
      const cached = localStorage.getItem('products_cache')
      const timestamp = localStorage.getItem('cache_timestamp')
      
      if (cached && timestamp) {
        const now = Date.now()
        const cacheAge = now - parseInt(timestamp)
        
        if (cacheAge < CACHE_DURATION) {
          productsCache = JSON.parse(cached)
          cacheTimestamp = parseInt(timestamp)
          products.value = productsCache || []
          return true
        }
      }
    } catch (e) {
      console.error('Failed to load from localStorage:', e)
    }
    return false
  }

  // Firestoreから商品データを読み込む
  const loadProducts = async (forceReload = false) => {
    // キャッシュがあれば使う
    if (!forceReload && productsCache && cacheTimestamp) {
      const now = Date.now()
      if ((now - cacheTimestamp) < CACHE_DURATION) {
        products.value = productsCache
        return
      }
    }

    // ローカルストレージから読み込み
    if (!forceReload && loadFromLocalStorage()) {
      return
    }

    loading.value = true
    error.value = null

    try {
      const { $firebase } = useNuxtApp()
      const { collection, getDocs } = await import('firebase/firestore')
      
      const collectionName = useFirestoreCollection('products')
      const querySnapshot = await getDocs(collection($firebase.db, collectionName))
      const loadedProducts: Product[] = []
      
      querySnapshot.forEach((doc) => {
        loadedProducts.push({
          id: doc.id,
          ...doc.data()
        } as Product)
      })

      // キャッシュに保存
      productsCache = loadedProducts
      cacheTimestamp = Date.now()
      products.value = loadedProducts

      // ローカルストレージに保存
      try {
        localStorage.setItem('products_cache', JSON.stringify(productsCache))
        localStorage.setItem('cache_timestamp', cacheTimestamp.toString())
      } catch (e) {
        console.error('Failed to save to localStorage:', e)
      }

      console.log(`Loaded ${loadedProducts.length} products`)
    } catch (e: any) {
      error.value = e.message
      console.error('Failed to load products:', e)
    } finally {
      loading.value = false
    }
  }

  // バーコードで商品を検索
  const searchByBarcode = (barcode: string): Product | undefined => {
    const trimmedBarcode = barcode.trim()
    return products.value.find(p => p.barcode.trim() === trimmedBarcode)
  }

  // 商品名で検索（部分一致）
  const searchByName = (query: string): Product[] => {
    if (!query) return products.value

    const q = query.toLowerCase()
    return products.value.filter(p => 
      p.name.toLowerCase().includes(q) ||
      (p.name2 && p.name2.toLowerCase().includes(q))
    )
  }

  // カテゴリーでフィルター
  const filterByCategory = (category: string): Product[] => {
    if (!category || category === 'すべて') return products.value
    return products.value.filter(p => p.className === category)
  }

  // 商品名とカテゴリーで検索
  const search = (query: string, category: string): Product[] => {
    let results = products.value

    // カテゴリーフィルター
    if (category && category !== 'すべて') {
      results = results.filter(p => p.className === category)
    }

    // 商品名検索
    if (query) {
      const q = query.toLowerCase()
      results = results.filter(p => 
        p.name.toLowerCase().includes(q) ||
        (p.name2 && p.name2.toLowerCase().includes(q)) ||
        p.barcode.includes(q)
      )
    }

    return results
  }

  // キャッシュをクリア
  const clearCache = () => {
    productsCache = null
    cacheTimestamp = null
    products.value = []
    localStorage.removeItem('products_cache')
    localStorage.removeItem('cache_timestamp')
  }

  return {
    products,
    loading,
    error,
    categories,
    loadProducts,
    searchByBarcode,
    searchByName,
    filterByCategory,
    search,
    clearCache
  }
}

