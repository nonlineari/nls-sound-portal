/**
 * Passthrough AudioWorklet. Replace process() with CIM / live-code DSP.
 * Load once: await ctx.audioWorklet.addModule('/sound-processor.js')
 * Then: const node = new AudioWorkletNode(ctx, 'sound-processor')
 * MIDI or CIM messages: node.port.postMessage({ type: 'note', midi: 60 })
 */
class SoundProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.port.onmessage = (event) => {
      this.last = event.data;
    };
  }

  process(inputs, outputs) {
    const input = inputs[0];
    const output = outputs[0];
    if (input && output) {
      for (let c = 0; c < output.length; c++) {
        output[c].set(input[c] || input[0] || []);
      }
    }
    return true;
  }
}

registerProcessor('sound-processor', SoundProcessor);
