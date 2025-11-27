/**
 * 初期データセットアップスクリプト
 * 
 * 使用方法:
 * npx tsx scripts/setup-initial-data.ts
 * 
 * 環境変数:
 * - SETUP_ENV: 'production' または 'staging'（デフォルト: staging）
 */

import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, setDoc } from 'firebase/firestore'
import type { Screen, ScreenPermission } from '../types/auth'

// 環境変数から設定を読み込み
const config = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
}

// 環境（staging または production）
const setupEnv = process.env.SETUP_ENV || 'staging'
const suffix = setupEnv === 'staging' ? '_stg' : ''

console.log(`Setup environment: ${setupEnv}`)
console.log(`Collection suffix: ${suffix || '(none)'}`)

// Firebaseを初期化
const app = initializeApp(config)
const db = getFirestore(app)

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
    address: '東京都港区赤坂',
    phone: '03-XXXX-XXXX',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

// データを投入
async function setupData() {
  try {
    console.log('\n=== 画面マスターの投入 ===')
    for (const screen of screens) {
      const docRef = doc(db, `screens${suffix}`, screen.id)
      await setDoc(docRef, screen)
      console.log(`✓ ${screen.name} (${screen.id})`)
    }

    console.log('\n=== 画面権限の投入 ===')
    for (const permission of screenPermissions) {
      const docRef = doc(db, `screenPermissions${suffix}`, permission.screenId)
      await setDoc(docRef, permission)
      console.log(`✓ ${permission.screenId} - 公開: ${permission.isPublic ? 'はい' : 'いいえ'}`)
    }

    console.log('\n=== 店舗マスターの投入 ===')
    for (const store of stores) {
      const docRef = doc(db, `stores${suffix}`, store.id)
      await setDoc(docRef, store)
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

