# nls-sound-portal

**[English](README.md)** · [日本語](README.ja.md) · **中文**

面向服务端渲染 / RSC 门户的 **仅客户端 Web Audio + MIDI 现场注入**。给现场编程艺术家和 DJ 玩家用的 **视听主义（Visualist）** 叠加层：同一场次里同时处理声音、MIDI 与画面。

页面主体保持为 Server Component。现场音频、MIDI、分析器、音序器 / CIM 运行时放在 `'use client'`。RSC 无法创建 `AudioContext`，也无法访问音频硬件。

现场演示：**https://iama.cc/nls-sound-portal/?lang=zh**

NLSAR 在 `/play` 使用同一套叠加层。

## 原则

| 层 | 负责 |
|----|------|
| 服务器 / RSC | HTML、新闻、CIM、布局 |
| `'use client'` | `AudioContext`、MIDI、分析器、AudioWorklet |

整场会话只用 **一个** `AudioContext`。不要在每次渲染时重建。节点存在 `Map` 里。在点击／轻触时 `resume()`（自动播放策略）。用 `setValueAtTime` / `setTargetAtTime`，不要写 `.value =`。卸载时关闭上下文。Web MIDI 需要 **HTTPS**。

语言：`?lang=zh`、浏览器设置，或 English / 日本語 / 中文 切换。

## 最小接入

```tsx
'use client';

import { useSoundPortal } from 'nls-sound-portal';

export function PlayClient() {
  const { resume } = useSoundPortal();
  return (
    <button type="button" onClick={() => resume()}>
      启用现场音频
    </button>
  );
}
```

门户路由仍是 Server Component。把客户端注入挂在宿主节点旁。没有 MIDI 设备时，按键 **A S D F G H J K** 对应 C4–C5。

这是 **客户端音频叠加层**。不实现远程代理、感染、匿名器或采集器。

MIT。NLS Records / [nonlineari](https://github.com/nonlineari)
