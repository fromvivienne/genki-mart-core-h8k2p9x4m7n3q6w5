/**
 * 権限管理システムの型定義
 */

// ユーザー役割
export type UserRole = 'sysadmin' | 'su' | 'manager' | 'staff'

// 権限レベル
export type PermissionLevel = 'edit' | 'view' | 'none'

// ユーザー情報
export interface User {
  uid: string                // Firebase Auth UID
  email: string
  displayName: string
  role: UserRole
  storeId?: string           // manager/staffの場合の所属店舗ID
  createdAt: string          // ISO形式の日時
  updatedAt: string          // ISO形式の日時
  createdBy?: string         // 作成者のUID
}

// 店舗情報
export interface Store {
  id: string
  name: string               // 店舗名
  code: string               // 店舗コード
  address?: string           // 住所
  phone?: string             // 電話番号
  createdAt: string          // ISO形式の日時
  updatedAt: string          // ISO形式の日時
}

// 画面情報
export interface Screen {
  id: string
  name: string               // 画面名（例: 値札作成）
  path: string               // ルートパス（例: /price-labels）
  description?: string       // 説明
  category?: string          // カテゴリー（例: 店舗運営、システム管理）
  order: number              // 表示順
  createdAt: string          // ISO形式の日時
  updatedAt: string          // ISO形式の日時
}

// 画面権限設定
export interface ScreenPermission {
  screenId: string           // 対象画面のID
  isPublic: boolean          // 一般公開フラグ（true = ログインなしでもアクセス可能）
  sysadmin: PermissionLevel  // システム管理者の権限
  su: PermissionLevel        // スーパーユーザの権限
  manager: PermissionLevel   // 店長の権限
  staff: PermissionLevel     // スタッフの権限
  updatedAt: string          // ISO形式の日時
  updatedBy?: string         // 更新者のUID
}

// 権限チェック結果
export interface PermissionCheck {
  canAccess: boolean         // アクセス可能か
  canEdit: boolean           // 編集可能か
  canView: boolean           // 参照可能か
  isPublic: boolean          // 一般公開されているか
  requiresAuth: boolean      // 認証が必要か
  level: PermissionLevel     // 権限レベル
}

// ユーザー作成・更新用の入力データ
export interface UserInput {
  email: string
  displayName: string
  role: UserRole
  storeId?: string
  password?: string          // 新規作成時のみ
}

// 役割の表示名
export const ROLE_LABELS: Record<UserRole, string> = {
  sysadmin: 'システム管理者',
  su: 'スーパーユーザ',
  manager: '店長',
  staff: 'スタッフ'
}

// 権限レベルの表示名
export const PERMISSION_LABELS: Record<PermissionLevel, string> = {
  edit: '編集',
  view: '参照',
  none: 'アクセス不可'
}

// 役割の説明
export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  sysadmin: 'すべての機能にアクセス可能。スーパーユーザを指定できます。',
  su: 'ユーザー管理と画面権限設定が可能。店長・スタッフを管理できます。',
  manager: '店舗運営に関する業務を実行できます。',
  staff: '店舗内の一般業務を実行できます。'
}

