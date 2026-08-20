# nls-sound-portal

**English** · [日本語](README.ja.md) · [中文](README.zh.md)

**Client-only Web Audio + MIDI live injector** for server-rendered / RSC portals. A Visualist overlay for **livecoding artists** and **DJ gamers** — sound, MIDI, and picture in one session.

The rest of the page stays a Server Component. Live audio, MIDI routing, the analyser, and any sequencer or CIM runtime live in `'use client'`. RSC cannot create an `AudioContext` or talk to the audio hardware.

Live demo: **https://iama.cc/nls-sound-portal/** · `?lang=en` · `?lang=ja` · `?lang=zh`

NLSAR uses this overlay on `/play` (`http://127.0.0.1:4212/play` when the research node is running).

## Rule

| Layer | Owns |
|-------|------|
| Server / RSC pages | HTML, news, CIM feeds, layout |
| `'use client'` | `AudioContext`, MIDI, analyser, AudioWorklet |

Create **one** `AudioContext` for the whole session. Never recreate it on every render. Store nodes in a `Map`. Resume from a click/tap (autoplay policy). Use `setValueAtTime` / `setTargetAtTime` instead of `.value =`. Close the context on unmount. **HTTPS** is required for Web MIDI (and some AudioContext features).

## Minimal integration

```tsx
'use client';

import { useSoundPortal } from 'nls-sound-portal';

export function PlayClient() {
  const { resume, noteOn, noteOff } = useSoundPortal();
  return (
    <button type="button" onClick={() => resume()}>
      Arm live audio
    </button>
  );
}
```

Keep the portal route itself a Server Component. Mount the client injector next to a host node:

```tsx
// app/play/page.tsx  — Server Component
export default function PlayPage() {
  return (
    <main>
      <h1>Play</h1>
      <div id="live-portal" />
      <SoundLiveInjector />
    </main>
  );
}
```

`SoundLiveInjector` uses `createPortal` so the sound UI (arm, MIDI meters, analyser, optional chat) can sit over the page **without remounting the audio graph**.

## MIDI → Web Audio

Note-on schedules with `AudioContext.currentTime`:

```ts
osc.frequency.setValueAtTime(freq, ctx.currentTime);
gain.gain.setTargetAtTime((vel / 127) * 0.4, ctx.currentTime, 0.01);
```

The demo is **monophonic** (one oscillator). For polyphony, spawn a new oscillator + envelope per note instead of reusing `'osc'`.

No MIDI device? Keys **A S D F G H J K** map to C4–C5.

## Analyser

An `AnalyserNode` sits after the gain stage (`fftSize = 256`). Drive a canvas or a CIM visual layer from `getByteFrequencyData` inside `requestAnimationFrame`.

## AudioWorklet (optional CIM / live-code DSP)

Custom processing belongs off the main thread so React hydration does not glitch audio.

```ts
await ctx.audioWorklet.addModule('/sound-processor.js');
const worklet = new AudioWorkletNode(ctx, 'sound-processor');
worklet.port.postMessage({ type: 'note', midi: 60 });
```

Replace `src/sound-processor.js` `process()` with your sequencer, effects, or Sexy Sequence runtime.

## Zero-build (no React)

```html
<div id="live-portal"></div>
<div class="sound-portal-overlay">
  <button id="arm-audio" type="button">Arm live audio</button>
  <canvas id="viz" width="160" height="36"></canvas>
  <span id="audio-state"></span>
  <span id="midi-state"></span>
</div>
<script src="./src/vanilla.js"></script>
```

`window.NLSSoundPortal.resume()` arms the graph. That is what NLSAR inlines on `/play`.

## Install

```bash
git clone https://github.com/nonlineari/nls-sound-portal.git
```

Copy `src/useSoundPortal.ts`, `src/SoundLiveInjector.tsx`, and `src/sound-processor.js` into a Next.js `app` tree, or import:

```ts
import { useSoundPortal, SoundLiveInjector } from 'nls-sound-portal';
```

Peer deps: `react` and `react-dom` ≥ 18 (optional if you only use `vanilla.js`).

## What this is not

This is a **client audio overlay**. It does not implement remote agents, infection, anonymizers, or collectors. Server pages stay view/search only.

## License

MIT. NLS Records / [nonlineari](https://github.com/nonlineari)
