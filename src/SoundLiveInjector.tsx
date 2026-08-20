'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSoundPortal } from './useSoundPortal';
import { t, detectLang, setLang, onLang, type Lang } from './i18n';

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
  /** en | ja | zh — defaults to browser / ?lang= / saved choice. */
  locale?: Lang;
};

/**
 * Inject the live sound bar over a server-rendered portal without remounting AudioContext.
 */
export default function SoundLiveInjector({
  targetId = 'live-portal',
  workletUrl,
  onChat,
  locale,
}: Props) {
  const { resume, nodes, noteOn, noteOff } = useSoundPortal({ workletUrl });
  const [lang, setLangState] = useState<Lang>(() => locale || detectLang());
  const [midiMode, setMidiMode] = useState<'off' | 'unavailable' | 'none' | 'on'>('off');
  const [midiNames, setMidiNames] = useState<string[]>([]);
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
      setMidiMode('unavailable');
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
      setMidiNames(names);
      setMidiMode(names.length ? 'on' : 'none');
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

  useEffect(() => {
    if (locale) setLang(locale);
    return onLang((next: Lang) => setLangState(next));
  }, [locale]);

  const midiLabel =
    midiMode === 'unavailable'
      ? t('midiUnavailable', undefined, lang)
      : midiMode === 'none'
        ? t('midiNone', undefined, lang)
        : midiMode === 'on'
          ? t('midiOn', { names: midiNames.join(', ') }, lang)
          : t('midiOff', undefined, lang);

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
        {t('arm', undefined, lang)}
      </button>
      <canvas ref={canvasRef} width={160} height={36} aria-hidden="true" />
      <span>
        {armed ? t('audioRunning', undefined, lang) : t('audioIdle', undefined, lang)}
      </span>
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
          <input
            name="q"
            type="search"
            placeholder={t('chatPlaceholder', undefined, lang)}
            autoComplete="off"
          />
        </form>
      ) : null}
    </div>,
    host
  );
}
