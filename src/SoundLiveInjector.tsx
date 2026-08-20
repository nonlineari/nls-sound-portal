'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSoundPortal } from './useSoundPortal';

type MidiAccessLike = {
  inputs: Iterable<{ name?: string; onmidimessage: ((e: { data: Uint8Array }) => void) | null }>;
};

type Props = {
  /** Host element id. Overlay portals here so the audio graph is not remounted. */
  targetId?: string;
  /** Optional AudioWorklet module URL (served as a static asset). */
  workletUrl?: string;
  /** Optional chat send from the overlay (e.g. NLSAR /api/bot). */
  onChat?: (text: string) => void;
};

/**
 * Inject the live sound bar over a server-rendered portal without remounting AudioContext.
 */
export default function SoundLiveInjector({
  targetId = 'live-portal',
  workletUrl,
  onChat,
}: Props) {
  const { resume, nodes, noteOn, noteOff } = useSoundPortal({ workletUrl });
  const [midiLabel, setMidiLabel] = useState('MIDI off');
  const [armed, setArmed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!armed) return;
    const analyser = nodes.get('analyser') as AnalyserNode | undefined;
    const canvas = canvasRef.current;
    if (!analyser || !canvas) return;
    const g = canvas.getContext('2d');
    if (!g) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const loop = () => {
      analyser.getByteFrequencyData(data);
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.fillStyle = '#33f7dd';
      const w = canvas.width / data.length;
      for (let i = 0; i < data.length; i++) {
        const h = (data[i] / 255) * canvas.height;
        g.fillRect(i * w, canvas.height - h, w, h);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [armed, nodes]);

  useEffect(() => {
    if (!armed) return;
    const nav = navigator as Navigator & {
      requestMIDIAccess?: () => Promise<MidiAccessLike>;
    };
    if (!nav.requestMIDIAccess) {
      setMidiLabel('Web MIDI unavailable — use keys A–K');
      return;
    }
    let cancelled = false;
    nav.requestMIDIAccess().then((midi) => {
      if (cancelled) return;
      const names: string[] = [];
      for (const input of midi.inputs) {
        names.push(input.name || 'input');
        input.onmidimessage = (e) => {
          const [status, note, vel] = e.data;
          if (status === 144 && vel > 0) noteOn(note, vel);
          else if (status === 128 || (status === 144 && vel === 0)) noteOff();
        };
      }
      setMidiLabel(names.length ? 'MIDI ' + names.join(', ') : 'MIDI: no inputs — keys A–K');
    });
    return () => {
      cancelled = true;
    };
  }, [armed, noteOn, noteOff]);

  useEffect(() => {
    if (!armed) return;
    const KEYS: Record<string, number> = {
      a: 60, s: 62, d: 64, f: 65, g: 67, h: 69, j: 71, k: 72,
    };
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const n = KEYS[e.key.toLowerCase()];
      if (n != null) noteOn(n, 100);
    };
    const up = (e: KeyboardEvent) => {
      if (KEYS[e.key.toLowerCase()] != null) noteOff();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [armed, noteOn, noteOff]);

  const host =
    typeof document !== 'undefined'
      ? document.getElementById(targetId) || document.body
      : null;
  if (!host) return null;

  return createPortal(
    <div className="sound-portal-overlay">
      <button
        type="button"
        onClick={async () => {
          await resume();
          setArmed(true);
        }}
      >
        Arm live audio
      </button>
      <canvas ref={canvasRef} width={160} height={36} aria-hidden="true" />
      <span>{armed ? 'AudioContext running' : 'AudioContext idle (client only)'}</span>
      <span>{midiLabel}</span>
      {onChat ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const input = (e.currentTarget.elements.namedItem('q') as HTMLInputElement | null);
            const text = (input?.value || '').trim();
            if (text) onChat(text);
            if (input) input.value = '';
          }}
        >
          <input name="q" type="search" placeholder="chat during play…" autoComplete="off" />
        </form>
      ) : null}
    </div>,
    host
  );
}
