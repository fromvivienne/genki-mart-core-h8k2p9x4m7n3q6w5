# 🎉 Genki Mart - Firebase + Nuxt

Firebase HostingとFirestoreを使用したNuxt.jsプロジェクトです。

## 🚀 機能

- **Nuxt 4**: 最新のNuxt.jsフレームワーク
- **Firebase Hosting**: 高速な静的サイトホスティング
- **Firestore**: NoSQLデータベース
- **Firebase Storage**: 音楽ファイルの保存
- **Material Design Icons**: 美しいアイコンセット
- **キーワード管理**: キーワードの登録・管理機能
- **音楽プレイリスト管理**: 店舗BGMシステム（開発中）

## 📋 前提条件

- Node.js 18以上
- npm または yarn
- Firebase CLI
- Firebaseプロジェクト

## 🛠️ セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Firebase Storage の初期設定

Firebase Consoleで以下を実施：

1. [Firebase Console](https://console.firebase.google.com/) を開く
2. プロジェクトを選択
3. 左メニューから「Storage」→「始める」をクリック
4. セキュリティルールで「テストモードで開始」を選択
5. ロケーションは「asia-northeast1」を選択

### 3. Firebase設定

Firebaseコンソールから取得した設定値を環境変数として設定してください：

```bash
# .envファイルを作成
NUXT_FIREBASE_API_KEY=your-api-key
NUXT_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NUXT_FIREBASE_PROJECT_ID=your-project-id
NUXT_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NUXT_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
NUXT_FIREBASE_APP_ID=your-app-id
```

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開いてアプリケーションを確認できます。

## 🚀 デプロイ

### Firebase Hostingへのデプロイ

```bash
# 完全デプロイ（Hosting + Firestore）
npm run deploy

# Hostingのみデプロイ
npm run deploy:hosting

# Firestoreのみデプロイ
npm run deploy:firestore
```

### 初回デプロイ時の注意

1. Firebaseプロジェクトが正しく設定されていることを確認
2. Firestoreデータベースが作成されていることを確認
3. **Firebase Storageが有効化されていることを確認**
4. 環境変数が正しく設定されていることを確認
5. セキュリティルールをデプロイ：
   ```bash
   npm run deploy:firestore
   npm run deploy:storage
   ```

## 📁 プロジェクト構造

```
genki-mart/
├── app/                    # Nuxtアプリケーション
│   └── app.vue            # メインアプリケーション（ルーター）
├── pages/                 # ページコンポーネント
│   ├── index.vue          # ホーム画面
│   ├── keywords.vue       # キーワード管理
│   └── music/             # 音楽管理
│       ├── index.vue      # 音楽管理ホーム
│       ├── tracks.vue     # 楽曲管理
│       ├── playlists.vue  # プレイリスト管理（予定）
│       ├── sets.vue       # セット管理（予定）
│       └── player.vue     # プレイヤー（予定）
├── composables/           # Vueコンポーザブル
│   └── useFirebase.ts     # Firebase初期化
├── firebase.json          # Firebase設定
├── firestore.rules        # Firestoreセキュリティルール
├── storage.rules          # Storageセキュリティルール
├── firestore.indexes.json # Firestoreインデックス
├── nuxt.config.ts         # Nuxt設定
└── package.json           # 依存関係
```

## 🔧 開発

### 利用可能なスクリプト

- `npm run dev` - 開発サーバー起動
- `npm run build` - プロダクションビルド
- `npm run preview` - ビルド結果のプレビュー
- `npm run deploy` - Firebaseへの完全デプロイ
- `npm run deploy:hosting` - Hostingのみデプロイ
- `npm run deploy:firestore` - Firestoreルールのみデプロイ
- `npm run deploy:storage` - Storageルールのみデプロイ

### Firestoreの使用例

```javascript
// プラグインからFirebaseインスタンスを取得
const { $firebase } = useNuxtApp()

// Firestoreからデータを取得
const { collection, getDocs } = await import('firebase/firestore')
const querySnapshot = await getDocs(collection($firebase.db, 'collection-name'))

// データを追加
const { addDoc } = await import('firebase/firestore')
const docRef = await addDoc(collection($firebase.db, 'collection-name'), {
  field: 'value'
})
```

## 🎵 音楽管理システム

### 機能
- **楽曲アップロード**: MP3/WAVなどの音楽ファイルをアップロード
- **楽曲管理**: 通常曲と固定曲を分けて管理
- **プレビュー再生**: アップロードした楽曲の試聴
- **プレイリスト管理**: 複数の楽曲をプレイリストとして管理（予定）
- **時間指定切り替え**: 時間帯別にプレイリストを自動切り替え（予定）
- **複数店舗対応**: プレイリストセットで複数店舗を管理（予定）

### Storageフォルダ構造
```
/music/
  ├── tracks/  # 通常の楽曲
  └── fixed/   # 固定曲（ゲンキマート用）
```

## 🔒 セキュリティ

Firestoreセキュリティルールは `firestore.rules`、Storageセキュリティルールは `storage.rules` ファイルで管理されています。
現在は開発用に全て許可していますが、本番環境にデプロイする前に、適切なセキュリティルールを設定してください。

## 📝 ライセンス

MIT License

## 🤝 コントリビューション

プルリクエストやイシューの報告を歓迎します！
