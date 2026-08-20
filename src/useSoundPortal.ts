'use client';

import { useCallback, useEffect, useRef } from 'react';

/**
 * Client-only live graph. RSC / Server Components must not create AudioContext.
 * Create one context for the session, resume() from a click/tap, keep nodes in a Map.
 */
export function useSoundPortal(options?: { workletUrl?: string }) {
  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<Map<string, AudioNode>>(new Map());

  useEffect(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    ctxRef.current = ctx;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const analyser = ctx.createAnalyser();

    osc.type = 'sawtooth';
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    gain.gain.value = 0;
    analyser.fftSize = 256;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(analyser);
    analyser.connect(ctx.destination);

    nodesRef.current.set('osc', osc);
    nodesRef.current.set('filter', filter);
    nodesRef.current.set('gain', gain);
    nodesRef.current.set('analyser', analyser);
    osc.start();

    const workletUrl = options?.workletUrl;
    if (workletUrl) {
      ctx.audioWorklet
        .addModule(workletUrl)
        .then(() => {
          const worklet = new AudioWorkletNode(ctx, 'sound-processor');
          nodesRef.current.set('worklet', worklet);
        })
        .catch(() => {
          /* worklet is optional */
        });
    }

    return () => {
      try {
        osc.stop();
      } catch {
        /* already stopped */
      }
      ctx.close();
      ctxRef.current = null;
      nodesRef.current.clear();
    };
  }, [options?.workletUrl]);

  const resume = useCallback(async () => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') await ctx.resume();
  }, []);

  const noteOn = useCallback((midiNote: number, velocity = 100) => {
    const ctx = ctxRef.current;
    const osc = nodesRef.current.get('osc') as OscillatorNode | undefined;
    const gain = nodesRef.current.get('gain') as GainNode | undefined;
    if (!ctx || !osc || !gain) return;
    const freq = 440 * Math.pow(2, (midiNote - 69) / 12);
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setTargetAtTime((velocity / 127) * 0.4, ctx.currentTime, 0.01);
  }, []);

  const noteOff = useCallback(() => {
    const ctx = ctxRef.current;
    const gain = nodesRef.current.get('gain') as GainNode | undefined;
    if (!ctx || !gain) return;
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  }, []);

  return {
    get ctx() {
      return ctxRef.current;
    },
    get nodes() {
      return nodesRef.current;
    },
    resume,
    noteOn,
    noteOff,
  };
}

export default useSoundPortal;
