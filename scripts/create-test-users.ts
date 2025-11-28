/**
 * テストユーザー作成スクリプト
 * 
 * 使用方法:
 * npx tsx scripts/create-test-users.ts
 */

import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'

// 環境（staging または production）
const setupEnv = process.env.SETUP_ENV || 'staging'
const suffix = setupEnv === 'staging' ? '_stg' : ''

console.log(`Setup environment: ${setupEnv}`)
console.log(`Collection suffix: ${suffix || '(none)'}`)

// Firebase Admin を初期化
const projectId = process.env.FIREBASE_PROJECT_ID || 'genki-mart'
initializeApp({
  projectId: projectId
})
const db = getFirestore()
const auth = getAuth()

// テストユーザーデータ（Firestore用）
// ※ 店舗情報は既存のstoresコレクションから取得してください
const testUsers = [
  { displayName: 'Staff1', email: 'staff1@gmail.com', role: 'staff', storeId: 'genki-akasaka' },
  { displayName: 'Staff2', email: 'staff2@gmail.com', role: 'staff', storeId: 'genki-shibuya' },
  { displayName: 'Staff3', email: 'staff3@gmail.com', role: 'staff', storeId: 'genki-shinjuku' },
  { displayName: 'Manager1', email: 'manager1@gmail.com', role: 'manager', storeId: 'genki-akasaka' },
  { displayName: 'Manager2', email: 'manager2@gmail.com', role: 'manager', storeId: 'genki-shibuya' },
  { displayName: 'SU1', email: 'su1@gmail.com', role: 'su' }
]

async function createTestData() {
  try {
    // ユーザーを追加
    console.log('\n=== テストユーザーの追加 ===')
    for (const user of testUsers) {
      try {
        // Firebase Authenticationでユーザーを作成
        const userRecord = await auth.createUser({
          email: user.email,
          password: 'password123',  // デフォルトパスワード
          displayName: user.displayName
        })
        
        console.log(`✓ Auth作成: ${user.displayName} (${user.email})`)
        
        // Firestoreにユーザー情報を保存
        await db.collection(`users${suffix}`).doc(userRecord.uid).set({
          uid: userRecord.uid,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          storeId: user.storeId || null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
        
        console.log(`  → Firestore保存: ${user.displayName}`)
        
      } catch (e: any) {
        if (e.code === 'auth/email-already-exists') {
          console.log(`⚠ スキップ: ${user.email} は既に存在します`)
        } else {
          console.error(`❌ ${user.email} の作成に失敗:`, e.message)
        }
      }
    }

    console.log('\n✅ テストデータの作成が完了しました！')
    console.log('\nデフォルトパスワード: password123')
    console.log('※ 本番環境では必ずパスワードを変更してください')
    
  } catch (error) {
    console.error('❌ エラーが発生しました:', error)
    process.exit(1)
  }
}

createTestData()

