# 画像フォルダ

このフォルダには、アプリケーションで使用する画像ファイルを配置します。

## 使用方法

### Vueコンポーネント内での画像の参照

```vue
<template>
  <!-- 通常の画像 -->
  <img src="/images/logo.png" alt="ロゴ" />
  
  <!-- 背景画像（CSS） -->
  <div class="banner" style="background-image: url('/images/banner.jpg')"></div>
</template>
```

### CSSでの画像の参照

```css
.background {
  background-image: url('/images/background.jpg');
}
```

## 推奨事項

### ファイル命名規則
- 小文字とハイフンを使用: `logo-main.png`
- 日本語は使用しない
- 分かりやすい名前を付ける

### ファイル形式
- **PNG**: ロゴ、アイコン、透明背景が必要な画像
- **JPG/JPEG**: 写真、背景画像
- **SVG**: ベクター画像、スケーラブルなアイコン
- **WebP**: 最新ブラウザ向けの最適化画像（推奨）

### 画像サイズの最適化
- 大きすぎる画像はページの読み込み速度を遅くします
- 画像圧縮ツールの使用を推奨:
  - [TinyPNG](https://tinypng.com/)
  - [Squoosh](https://squoosh.app/)
  - [ImageOptim](https://imageoptim.com/)

### 推奨サイズ
- **ロゴ**: 幅200-400px（高解像度用に2倍サイズも用意）
- **バナー**: 幅1920px以下
- **サムネイル**: 幅300-600px
- **アイコン**: 32x32, 64x64, 128x128

## フォルダ構成の例

```
images/
├── logos/
│   ├── logo.png
│   └── logo-small.png
├── backgrounds/
│   ├── hero-background.jpg
│   └── pattern.png
├── icons/
│   ├── music.svg
│   └── playlist.svg
└── thumbnails/
    └── track-thumbnail.jpg
```

## 配置後の確認

ファイルを配置したら、以下のURLでアクセス可能か確認してください：
- http://localhost:3000/images/your-image.png

