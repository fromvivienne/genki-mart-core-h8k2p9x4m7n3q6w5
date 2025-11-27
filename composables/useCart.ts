import { ref } from 'vue'
import type { Product } from './useProduct'

export interface CartItem extends Product {
  // 一時的な編集内容を保持
  editedName?: string
  editedName2?: string
  editedPrice?: number
  editedDescription?: string
  editedAdditionalInfo?: string
}

// グローバルな状態として定義（ページ間で共有）
const cart = ref<CartItem[]>([])

export const useCart = () => {

  // カートに商品を追加
  const addToCart = (product: Product) => {
    // 重複チェック
    const exists = cart.value.find(item => item.id === product.id)
    if (exists) {
      return false
    }

    cart.value.push({ ...product })
    return true
  }

  // カートから商品を削除
  const removeFromCart = (productId: string) => {
    const index = cart.value.findIndex(item => item.id === productId)
    if (index !== -1) {
      cart.value.splice(index, 1)
      return true
    }
    return false
  }

  // カートをクリア
  const clearCart = () => {
    cart.value = []
  }

  // 商品情報を編集
  const updateCartItem = (productId: string, updates: Partial<CartItem>) => {
    const item = cart.value.find(i => i.id === productId)
    if (item) {
      Object.assign(item, updates)
      return true
    }
    return false
  }

  // 表示用の商品名を取得（編集されていればそちらを優先）
  const getDisplayName = (item: CartItem): string => {
    return item.editedName || item.name
  }

  // 表示用のブランド名を取得
  const getDisplayName2 = (item: CartItem): string => {
    return item.editedName2 || item.name2 || ''
  }

  // 表示用の価格を取得
  const getDisplayPrice = (item: CartItem): number => {
    return item.editedPrice !== undefined ? item.editedPrice : item.salesPrice
  }

  // 表示用の説明を取得
  const getDisplayDescription = (item: CartItem): string => {
    return item.editedDescription || item.description || ''
  }

  // 表示用の追加情報を取得
  const getDisplayAdditionalInfo = (item: CartItem): string => {
    return item.editedAdditionalInfo || ''
  }

  // カート内の商品数
  const cartCount = computed(() => cart.value.length)

  // カートが空かどうか
  const isEmpty = computed(() => cart.value.length === 0)

  return {
    cart,
    cartCount,
    isEmpty,
    addToCart,
    removeFromCart,
    clearCart,
    updateCartItem,
    getDisplayName,
    getDisplayName2,
    getDisplayPrice,
    getDisplayDescription,
    getDisplayAdditionalInfo
  }
}

