# 役割ベースアクセス制御（RBAC）システム セットアップガイド

## 概要

このシステムは、ユーザーごとに役割を割り当て、画面ごとのアクセス権限を制御する機能を提供します。

## 役割（Role）の種類

| 役割 | コード | 説明 |
|------|--------|------|
| システム管理者 | `sysadmin` | すべての機能にアクセス可能。スーパーユーザを指定できる |
| スーパーユーザ | `su` | ユーザー管理と画面権限設定が可能。店長・スタッフを管理できる |
| 店長 | `manager` | 店舗運営に関する業務を実行できる |
| スタッフ | `staff` | 店舗内の一般業務を実行できる |

## 権限レベル

- **編集（edit）**: 参照・編集が可能
- **参照（view）**: 参照のみ可能
- **アクセス不可（none）**: アクセス不可

## セットアップ手順

### 1. 必要なパッケージのインストール

```bash
npm install
```

### 2. 初期データの投入

開発環境（STG）に初期データを投入：

```bash
npm run setup:initial-data
```

本番環境に初期データを投入：

```bash
npm run setup:initial-data:prod
```

このスクリプトは以下のデータを作成します：
- 画面マスター（screens）
- 画面権限設定（screenPermissions）
- 店舗マスター（stores）

### 3. Firestore Rulesのデプロイ

```bash
npm run deploy:firestore
```

### 4. 初期ユーザーの作成

#### 4.1. Firebase Authenticationでユーザーを作成

Firebase Consoleから：
1. Authentication > Users > Add user
2. メールアドレスとパスワードを入力
3. UIDをコピーしておく

#### 4.2. Firestoreにユーザー情報を追加

Firebase Consoleから：
1. Firestore Database > `users_stg`（開発環境）または `users`（本番環境）
2. ドキュメントIDに Firebase Auth の UID を入力
3. 以下のフィールドを設定：

```javascript
{
  uid: "<Firebase AuthのUID>",
  email: "admin@example.com",
  displayName: "管理者",
  role: "sysadmin",  // または "su", "manager", "staff"
  storeId: "genki-akasaka",  // manager/staffの場合のみ
  createdAt: "2025-11-27T00:00:00.000Z",  // ISO形式の日時
  updatedAt: "2025-11-27T00:00:00.000Z"   // ISO形式の日時
}
```

### 5. 開発サーバーの起動

```bash
npm run dev
```

## 管理画面

### ユーザー管理（/admin/users）

- **アクセス権限**: sysadmin, su
- **機能**:
  - ユーザーの一覧表示
  - ユーザー情報の編集
  - ユーザーの削除
  - 役割の変更
  - 店舗の割り当て

### 画面権限マトリクス設定（/admin/permissions）

- **アクセス権限**: sysadmin, su
- **機能**:
  - 各画面の一般公開設定
  - 役割ごとの権限レベル設定（編集/参照/不可）
  - 一括保存

### 店舗マスター管理（/admin/stores）

- **アクセス権限**: sysadmin, su
- **機能**:
  - 店舗の一覧表示
  - 店舗の登録
  - 店舗情報の編集
  - 店舗の削除

## 実装内容

### 1. データ構造

#### Firestoreコレクション

- `users` / `users_stg`: ユーザー情報
- `stores` / `stores_stg`: 店舗マスター
- `screens` / `screens_stg`: 画面マスター
- `screenPermissions` / `screenPermissions_stg`: 画面権限設定

### 2. Composables

#### `useAuth()`

ユーザー認証と役割管理

```typescript
const { 
  user,              // Firebase Auth User
  userProfile,       // Firestoreのユーザー情報
  isAuthenticated,   // 認証済みか
  userRole,          // ユーザーの役割
  isSysAdmin,        // システム管理者か
  isSuperUser,       // スーパーユーザか
  isManager,         // 店長か
  isStaff,           // スタッフか
  isAdmin,           // 管理者権限を持つか（sysadmin または su）
  hasRole,           // 特定の役割を持つかチェック
  hasAnyRole,        // いずれかの役割を持つかチェック
  signIn,            // ログイン
  signOut            // ログアウト
} = useAuth()
```

#### `usePermission()`

画面アクセス権限の管理

```typescript
const {
  permissions,           // すべての画面権限
  loadPermissions,       // 権限を読み込み
  checkScreenAccess,     // 画面へのアクセス権限をチェック
  canAccessScreen,       // 画面にアクセス可能か
  canEditScreen,         // 画面を編集可能か
  canViewScreen,         // 画面を参照可能か
  updateScreenPermission // 権限設定を更新
} = usePermission()
```

#### `useFirestoreCollection()`

環境に応じたコレクション名の取得

```typescript
// 開発環境（.env.local）: 'products_stg'
// 本番環境（.env）: 'products'
const collectionName = useFirestoreCollection('products')
```

### 3. Middleware

#### `auth.ts`

認証が必要なページで使用

```typescript
definePageMeta({
  middleware: ['auth']
})
```

#### `permission.ts`

権限チェックが必要なページで使用（将来的に適用）

```typescript
definePageMeta({
  middleware: ['auth', 'permission']
})
```

### 4. 型定義

`types/auth.ts` に以下の型が定義されています：

- `UserRole`: ユーザー役割
- `PermissionLevel`: 権限レベル
- `User`: ユーザー情報
- `Store`: 店舗情報
- `Screen`: 画面情報
- `ScreenPermission`: 画面権限設定
- `PermissionCheck`: 権限チェック結果

## 使用例

### ページで役割をチェック

```vue
<script setup lang="ts">
const { isAdmin, isSysAdmin } = useAuth()

// 管理者のみアクセス可能
if (!isAdmin.value) {
  navigateTo('/')
}
</script>
```

### ページで権限をチェック

```vue
<script setup lang="ts">
const { canEditScreen } = usePermission()

const canEdit = computed(() => canEditScreen('/price-labels/manage'))
</script>

<template>
  <button v-if="canEdit" @click="edit">編集</button>
</template>
```

### 条件付きでUIを表示

```vue
<script setup lang="ts">
const { isSuperUser, isManager } = useAuth()
</script>

<template>
  <!-- SUとManagerのみ表示 -->
  <div v-if="isSuperUser || isManager">
    <button>CSV取り込み</button>
  </div>
</template>
```

## トラブルシューティング

### ログイン後にユーザー情報が取得できない

1. Firestoreの `users` または `users_stg` コレクションにユーザー情報が存在するか確認
2. Firebase Auth の UID と Firestore のドキュメントIDが一致しているか確認
3. Firestore Rulesで読み取り権限があるか確認

### 画面にアクセスできない

1. `screenPermissions` コレクションに該当画面の権限設定があるか確認
2. ユーザーの役割が正しく設定されているか確認
3. ブラウザのコンソールでエラーを確認

### 環境（STG/本番）の切り替え

- 開発環境: `.env.local` に `NUXT_PUBLIC_FIRESTORE_SUFFIX=_stg` を設定
- 本番環境: `.env` では `NUXT_PUBLIC_FIRESTORE_SUFFIX` を設定しない（空）

## 今後の拡張

- [ ] ユーザー新規作成機能の実装（現在はFirebase Authenticationで手動作成）
- [ ] 権限不足時の専用エラーページ
- [ ] アクセスログの記録
- [ ] 役割のカスタマイズ機能
- [ ] 画面ごとの詳細な権限設定（フィールドレベル）

## 参考資料

- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Cloud Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Nuxt Middleware](https://nuxt.com/docs/guide/directory-structure/middleware)

