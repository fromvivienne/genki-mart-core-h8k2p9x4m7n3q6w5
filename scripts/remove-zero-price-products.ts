/**
 * 0ドルの商品を削除するスクリプト
 * 
 * 使用方法:
 * npx tsx scripts/remove-zero-price-products.ts
 * 
 * 環境変数:
 * - SETUP_ENV: 'production' または 'staging'（デフォルト: staging）
 * - DRY_RUN: 'true'にすると削除せずに確認のみ（デフォルト: false）
 */

import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

// 環境（staging または production）
const setupEnv = process.env.SETUP_ENV || 'staging'
const suffix = setupEnv === 'staging' ? '_stg' : ''
const isDryRun = process.env.DRY_RUN === 'true'

console.log(`環境: ${setupEnv}`)
console.log(`コレクション: products${suffix}`)
console.log(`実行モード: ${isDryRun ? 'ドライラン（削除しない）' : '実際に削除'}`)
console.log('')

// Firebase Admin を初期化
const projectId = process.env.FIREBASE_PROJECT_ID || 'genki-mart'
initializeApp({
  projectId: projectId
})
const db = getFirestore()

async function removeZeroPriceProducts() {
  try {
    const collectionName = `products${suffix}`
    const productsRef = db.collection(collectionName)
    
    // 0ドルの商品を検索
    const snapshot = await productsRef.where('salesPrice', '==', 0).get()
    
    console.log(`${collectionName}コレクションで0ドルの商品を${snapshot.size}件見つけました\n`)
    
    if (snapshot.empty) {
      console.log('削除する商品がありません')
      return
    }
    
    // 削除対象の商品を表示
    console.log('=== 削除対象の商品 ===')
    const docsToDelete: any[] = []
    snapshot.forEach(doc => {
      const data = doc.data()
      console.log(`ID: ${doc.id}`)
      console.log(`  商品名: ${data.name || '(名前なし)'}`)
      console.log(`  ブランド名: ${data.name2 || '(なし)'}`)
      console.log(`  バーコード: ${data.barcode || '(なし)'}`)
      console.log(`  カテゴリー: ${data.className || '(なし)'}`)
      console.log(`  価格: $${data.salesPrice || 0}`)
      console.log('')
      docsToDelete.push(doc)
    })
    
    if (isDryRun) {
      console.log(`ℹ️  ドライランモードです。実際には削除しません。`)
      console.log(`ℹ️  削除予定: ${docsToDelete.length}件`)
      console.log(`ℹ️  実際に削除する場合は、環境変数 DRY_RUN なしで実行してください。`)
    } else {
      // バッチで削除
      console.log('削除を開始します...')
      const batchSize = 500 // Firestoreのバッチ制限
      
      for (let i = 0; i < docsToDelete.length; i += batchSize) {
        const batch = db.batch()
        const batchDocs = docsToDelete.slice(i, i + batchSize)
        
        batchDocs.forEach(doc => {
          batch.delete(doc.ref)
        })
        
        await batch.commit()
        console.log(`✓ ${Math.min(i + batchSize, docsToDelete.length)}/${docsToDelete.length} 件削除完了`)
      }
      
      console.log(`\n✅ 合計 ${docsToDelete.length}件の0ドル商品を削除しました！`)
      console.log('\n⚠️  次のステップ:')
      console.log('1. ブラウザの開発者ツールを開く')
      console.log('2. コンソールで以下を実行してキャッシュをクリア:')
      console.log('   localStorage.removeItem("products_cache")')
      console.log('   localStorage.removeItem("cache_timestamp")')
      console.log('3. ページをリロード')
    }
    
  } catch (error) {
    console.error('❌ エラーが発生しました:', error)
    process.exit(1)
  }
}

removeZeroPriceProducts()

