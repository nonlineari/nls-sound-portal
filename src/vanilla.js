/**
 * Zero-build sound portal. One AudioContext per session.
 * RSC / server HTML stays static; this script is the client injector.
 *
 *   <div id="live-portal"></div>
 *   <script type="module" src="./src/vanilla.js"></script>
 */
(function (global) {
  const ctxRef = { current: null };
  const nodes = new Map();
  let raf = 0;
  let armed = false;

  const KEYS = { a: 60, s: 62, d: 64, f: 65, g: 67, h: 69, j: 71, k: 72 };

  function ensureGraph() {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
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
    osc.start();
    nodes.set('osc', osc);
    nodes.set('filter', filter);
    nodes.set('gain', gain);
    nodes.set('analyser', analyser);
    return ctx;
  }

  function noteOn(midiNote, velocity) {
    const ctx = ctxRef.current;
    const osc = nodes.get('osc');
    const gain = nodes.get('gain');
    if (!ctx || !osc || !gain) return;
    const freq = 440 * Math.pow(2, (midiNote - 69) / 12);
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setTargetAtTime(((velocity || 100) / 127) * 0.4, ctx.currentTime, 0.01);
  }

  function noteOff() {
    const ctx = ctxRef.current;
    const gain = nodes.get('gain');
    if (!ctx || !gain) return;
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  }

  function draw() {
    const analyser = nodes.get('analyser');
    const canvas = document.getElementById('viz');
    if (!analyser || !canvas) return;
    const g = canvas.getContext('2d');
    const data = new Uint8Array(analyser.frequencyBinCount);
    function loop() {
      analyser.getByteFrequencyData(data);
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.fillStyle = '#33f7dd';
      const w = canvas.width / data.length;
      for (let i = 0; i < data.length; i++) {
        const h = (data[i] / 255) * canvas.height;
        g.fillRect(i * w, canvas.height - h, w, h);
      }
      raf = requestAnimationFrame(loop);
    }
    cancelAnimationFrame(raf);
    loop();
  }

  async function midi() {
    const label = document.getElementById('midi-state');
    if (!navigator.requestMIDIAccess) {
      if (label) label.textContent = 'Web MIDI unavailable — keys A–K';
      return;
    }
    const access = await navigator.requestMIDIAccess();
    const names = [];
    access.inputs.forEach((input) => {
      names.push(input.name || 'input');
      input.onmidimessage = (e) => {
        const [status, note, vel] = e.data;
        if (status === 144 && vel > 0) noteOn(note, vel);
        else if (status === 128 || (status === 144 && vel === 0)) noteOff();
      };
    });
    if (label) {
      label.textContent = names.length
        ? 'MIDI ' + names.join(', ')
        : 'MIDI: no inputs — keys A–K';
    }
  }

  function bindKeys() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const n = KEYS[e.key.toLowerCase()];
      if (n != null) noteOn(n, 100);
    });
    window.addEventListener('keyup', (e) => {
      if (KEYS[e.key.toLowerCase()] != null) noteOff();
    });
  }

  async function resume() {
    const ctx = ensureGraph();
    if (ctx.state === 'suspended') await ctx.resume();
    armed = true;
    const st = document.getElementById('audio-state');
    if (st) st.textContent = 'AudioContext ' + ctx.state;
    draw();
    bindKeys();
    await midi();
  }

  async function loadWorklet(url) {
    const ctx = ensureGraph();
    await ctx.audioWorklet.addModule(url);
    const worklet = new AudioWorkletNode(ctx, 'sound-processor');
    nodes.set('worklet', worklet);
    return worklet;
  }

  function close() {
    cancelAnimationFrame(raf);
    const ctx = ctxRef.current;
    if (ctx) ctx.close();
    ctxRef.current = null;
    nodes.clear();
    armed = false;
  }

  global.NLSSoundPortal = {
    resume,
    midi,
    ensureGraph,
    noteOn,
    noteOff,
    loadWorklet,
    close,
    nodes,
    get armed() {
      return armed;
    },
  };

  document.addEventListener('DOMContentLoaded', () => {
    const arm = document.getElementById('arm-audio');
    if (arm) arm.addEventListener('click', () => { resume(); });
  });
})(typeof window !== 'undefined' ? window : globalThis);
