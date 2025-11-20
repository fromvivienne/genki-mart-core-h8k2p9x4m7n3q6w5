# Favicon 配置ガイド

## 必要なファイル

以下のファイルをこのフォルダに配置してください：

### 1. **favicon.ico** (必須)
- サイズ: 16x16, 32x32, 48x48 のマルチアイコン
- 形式: ICO
- 用途: ブラウザのタブ、ブックマーク

### 2. **favicon-16x16.png** (推奨)
- サイズ: 16x16 ピクセル
- 形式: PNG
- 用途: ブラウザのタブ（小）

### 3. **favicon-32x32.png** (推奨)
- サイズ: 32x32 ピクセル
- 形式: PNG
- 用途: ブラウザのタブ（標準）

### 4. **apple-touch-icon.png** (推奨)
- サイズ: 180x180 ピクセル
- 形式: PNG
- 用途: iOSのホーム画面アイコン

## オプションファイル

### 5. **favicon-192x192.png** (任意)
- サイズ: 192x192 ピクセル
- 形式: PNG
- 用途: Android Chrome のホーム画面

### 6. **favicon-512x512.png** (任意)
- サイズ: 512x512 ピクセル
- 形式: PNG
- 用途: PWA、高解像度ディスプレイ

## 推奨サイズ一覧

| ファイル名 | サイズ | 形式 | 優先度 |
|-----------|--------|------|--------|
| favicon.ico | 16x16, 32x32, 48x48 | ICO | 必須 |
| favicon-16x16.png | 16x16 | PNG | 高 |
| favicon-32x32.png | 32x32 | PNG | 高 |
| apple-touch-icon.png | 180x180 | PNG | 中 |
| favicon-192x192.png | 192x192 | PNG | 低 |
| favicon-512x512.png | 512x512 | PNG | 低 |

## 作成方法

### オンラインツールを使用
- [Favicon Generator](https://realfavicongenerator.net/)
- [Favicon.io](https://favicon.io/)

上記のツールに1つの画像（推奨: 512x512以上）をアップロードすると、
すべてのサイズのfaviconを自動生成できます。

## 配置後の確認

ファイルを配置したら、以下のURLでアクセス可能か確認してください：
- http://localhost:3000/favicon/favicon.ico
- http://localhost:3000/favicon/favicon-32x32.png

## 注意事項

- ファイル名は正確に記載してください（大文字小文字を区別）
- PNGファイルは透明背景を推奨
- 最小限必要なのは **favicon.ico** のみです

