/**
 * 初期データセットアップスクリプト
 * 
 * 使用方法:
 * npx tsx scripts/setup-initial-data.ts
 * 
 * 環境変数:
 * - SETUP_ENV: 'production' または 'staging'（デフォルト: staging）
 * 
 * 注意: このスクリプトはFirebase Admin SDKを使用します。
 * Firebase Consoleから初期データを手動で追加することも可能です。
 */

import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import type { Screen, ScreenPermission } from '../types/auth'

// 環境（staging または production）
const setupEnv = process.env.SETUP_ENV || 'staging'
const suffix = setupEnv === 'staging' ? '_stg' : ''

console.log(`Setup environment: ${setupEnv}`)
console.log(`Collection suffix: ${suffix || '(none)'}`)

// Firebase Admin を初期化（プロジェクトIDのみで初期化）
const projectId = process.env.FIREBASE_PROJECT_ID || 'genki-mart'
initializeApp({
  projectId: projectId
})
const db = getFirestore()

// 画面マスターの初期データ
const screens: Screen[] = [
  {
    id: 'price-labels',
    name: '値札作成',
    path: '/price-labels',
    description: '商品の値札を作成・印刷',
    category: '店舗運営',
    order: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'price-labels-manage',
    name: 'CSV管理',
    path: '/price-labels/manage',
    description: '商品マスターのCSV取り込み・管理',
    category: '店舗運営',
    order: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'music-player',
    name: '音楽プレイヤー',
    path: '/music/player',
    description: '店舗BGMプレイヤー',
    category: '店舗運営',
    order: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'music-manage',
    name: '音楽管理',
    path: '/music/manage',
    description: 'BGM・プレイリストの管理',
    category: '店舗運営',
    order: 4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'admin-users',
    name: 'ユーザー管理',
    path: '/admin/users',
    description: 'ユーザーの追加・編集・削除',
    category: 'システム管理',
    order: 10,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'admin-permissions',
    name: '画面権限設定',
    path: '/admin/permissions',
    description: '画面ごとの役割別権限設定',
    category: 'システム管理',
    order: 11,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'admin-stores',
    name: '店舗マスター',
    path: '/admin/stores',
    description: '店舗情報の管理',
    category: 'システム管理',
    order: 12,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

// 画面権限の初期設定
const screenPermissions: ScreenPermission[] = [
  {
    screenId: 'price-labels',
    isPublic: true,  // 一般公開
    sysadmin: 'edit',
    su: 'edit',
    manager: 'edit',
    staff: 'view',
    updatedAt: new Date().toISOString()
  },
  {
    screenId: 'price-labels-manage',
    isPublic: false,  // ログイン必須
    sysadmin: 'edit',
    su: 'edit',
    manager: 'edit',
    staff: 'none',
    updatedAt: new Date().toISOString()
  },
  {
    screenId: 'music-player',
    isPublic: true,  // 一般公開
    sysadmin: 'edit',
    su: 'edit',
    manager: 'edit',
    staff: 'edit',
    updatedAt: new Date().toISOString()
  },
  {
    screenId: 'music-manage',
    isPublic: false,  // ログイン必須
    sysadmin: 'edit',
    su: 'edit',
    manager: 'edit',
    staff: 'none',
    updatedAt: new Date().toISOString()
  },
  {
    screenId: 'admin-users',
    isPublic: false,  // ログイン必須
    sysadmin: 'edit',
    su: 'edit',
    manager: 'none',
    staff: 'none',
    updatedAt: new Date().toISOString()
  },
  {
    screenId: 'admin-permissions',
    isPublic: false,  // ログイン必須
    sysadmin: 'edit',
    su: 'edit',
    manager: 'none',
    staff: 'none',
    updatedAt: new Date().toISOString()
  },
  {
    screenId: 'admin-stores',
    isPublic: false,  // ログイン必須
    sysadmin: 'edit',
    su: 'edit',
    manager: 'view',
    staff: 'none',
    updatedAt: new Date().toISOString()
  }
]

// 店舗マスターの初期データ
const stores = [
  {
    id: 'genki-akasaka',
    name: '元気 赤坂店',
    code: 'AKASAKA',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

// undefinedフィールドを削除するヘルパー関数
function removeUndefined(obj: any): any {
  const cleaned: any = {}
  for (const key in obj) {
    if (obj[key] !== undefined) {
      cleaned[key] = obj[key]
    }
  }
  return cleaned
}

// データを投入
async function setupData() {
  try {
    console.log('\n=== 画面マスターの投入 ===')
    for (const screen of screens) {
      try {
        const cleanData = removeUndefined(screen)
        await db.collection(`screens${suffix}`).doc(screen.id).set(cleanData)
        console.log(`✓ ${screen.name} (${screen.id})`)
      } catch (e: any) {
        console.error(`❌ ${screen.name} (${screen.id}) の投入に失敗:`, e.message)
      }
    }

    console.log('\n=== 画面権限の投入 ===')
    for (const permission of screenPermissions) {
      const cleanData = removeUndefined(permission)
      await db.collection(`screenPermissions${suffix}`).doc(permission.screenId).set(cleanData)
      console.log(`✓ ${permission.screenId} - 公開: ${permission.isPublic ? 'はい' : 'いいえ'}`)
    }

    console.log('\n=== 店舗マスターの投入 ===')
    for (const store of stores) {
      const cleanData = removeUndefined(store)
      await db.collection(`stores${suffix}`).doc(store.id).set(cleanData)
      console.log(`✓ ${store.name} (${store.code})`)
    }

    console.log('\n✅ 初期データのセットアップが完了しました！')
    console.log('\n次のステップ:')
    console.log('1. Firebase Authenticationでユーザーを作成')
    console.log('2. Firestoreの users コレクションに以下の形式でデータを追加:')
    console.log(`   ドキュメントID: <Firebase AuthのUID>`)
    console.log('   フィールド:')
    console.log('   - uid: <Firebase AuthのUID>')
    console.log('   - email: <メールアドレス>')
    console.log('   - displayName: <表示名>')
    console.log('   - role: "sysadmin" または "su" または "manager" または "staff"')
    console.log('   - storeId: "genki-akasaka" (manager/staffの場合)')
    console.log('   - createdAt: <ISO形式の日時>')
    console.log('   - updatedAt: <ISO形式の日時>')
    
  } catch (error) {
    console.error('❌ エラーが発生しました:', error)
    process.exit(1)
  }
}

setupData()

