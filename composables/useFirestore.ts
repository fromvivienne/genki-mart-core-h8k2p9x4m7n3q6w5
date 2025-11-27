/**
 * Firestoreのコレクション名を環境に応じて取得するヘルパー
 * 
 * 使用方法:
 * const collectionName = useFirestoreCollection('products')
 * // 開発環境(.env.local): 'products_stg'
 * // 本番環境(.env): 'products'
 */
export const useFirestoreCollection = (baseName: string): string => {
  const config = useRuntimeConfig()
  const suffix = config.public.firestoreSuffix || ''
  return `${baseName}${suffix}`
}

/**
 * 環境情報を取得
 */
export const useFirestoreEnv = () => {
  const config = useRuntimeConfig()
  const suffix = config.public.firestoreSuffix || ''
  
  return {
    suffix,
    isProduction: suffix === '',
    isStaging: suffix === '_stg',
    environment: suffix === '' ? 'production' : 'staging'
  }
}

