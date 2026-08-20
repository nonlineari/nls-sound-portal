# nls-sound-portal

**[English](README.md)** · **日本語** · [中文](README.zh.md)

サーバー描画 / RSC ポータル向けの **クライアント専用 Web Audio + MIDI ライブ注入**。ライブコーディングのアーティストと DJ ゲーマーのための **ヴィジュアリスト**・オーバーレイです。音・MIDI・映像をひとつのセッションにまとめます。

ページ本体は Server Component のまま。ライブ音声、MIDI、アナライザー、シーケンサ / CIM ランタイムは `'use client'` に置きます。RSC は `AudioContext` を作れません。

ライブデモ：**https://iama.cc/nls-sound-portal/?lang=ja**

NLSAR は `/play` で同じオーバーレイを使います。

## 原則

| 層 | 担当 |
|----|------|
| サーバー / RSC | HTML、ニュース、CIM、レイアウト |
| `'use client'` | `AudioContext`、MIDI、アナライザー、AudioWorklet |

セッション全体で **一つの** `AudioContext`。再レンダーごとに作り直さない。ノードは `Map` に保持。クリック／タップで `resume()`（自動再生ポリシー）。`.value =` ではなく `setValueAtTime` / `setTargetAtTime`。アンマウント時に close。Web MIDI には **HTTPS** が必要です。

言語は `?lang=ja`、ブラウザ設定、または English / 日本語 / 中文 の切替です。

## 最小の組み込み

```tsx
'use client';

import { useSoundPortal } from 'nls-sound-portal';

export function PlayClient() {
  const { resume } = useSoundPortal();
  return (
    <button type="button" onClick={() => resume()}>
      ライブ音声を有効化
    </button>
  );
}
```

ポータルのルートは Server Component のまま。ホストノードの隣にクライアント注入を置きます。MIDI が無い場合はキー **A S D F G H J K** が C4–C5 です。

これは **クライアント音声オーバーレイ** です。遠隔エージェントや感染、匿名化、収集は実装しません。

MIT。NLS Records / [nonlineari](https://github.com/nonlineari)
