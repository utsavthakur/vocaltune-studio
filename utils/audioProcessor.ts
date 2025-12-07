import { AudioEffects } from '../types';

let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;
let activeSource: AudioBufferSourceNode | null = null;

// Initialize Audio Context
export const getAudioContext = (): AudioContext => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
};

// Create a synthetic Impulse Response for Reverb
const createImpulseResponse = (duration: number, decay: number, reverse: boolean): AudioBuffer => {
  const ctx = getAudioContext();
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * duration;
  const impulse = ctx.createBuffer(2, length, sampleRate);
  const left = impulse.getChannelData(0);
  const right = impulse.getChannelData(1);

  for (let i = 0; i < length; i++) {
    const n = reverse ? length - i : i;
    // Simple noise with exponential decay
    left[i] = (Math.random() * 2 - 1) * Math.pow(1 - n / length, decay);
    right[i] = (Math.random() * 2 - 1) * Math.pow(1 - n / length, decay);
  }
  return impulse;
};

// Distortion Curve
const makeDistortionCurve = (amount: number) => {
  const k = typeof amount === 'number' ? amount : 50;
  const n_samples = 44100;
  const curve = new Float32Array(n_samples);
  const deg = Math.PI / 180;
  
  for (let i = 0; i < n_samples; ++i) {
    const x = (i * 2) / n_samples - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
};

export const playAudioWithEffects = async (
  audioBuffer: AudioBuffer,
  effects: AudioEffects,
  onEnded: () => void
) => {
  const ctx = getAudioContext();

  // Stop previous source if playing
  if (activeSource) {
    try {
      activeSource.stop();
    } catch (e) {
      // ignore
    }
  }

  activeSource = ctx.createBufferSource();
  activeSource.buffer = audioBuffer;

  // 1. Pitch Shift (Basic Detune)
  // Note: True auto-tune (formant preserving pitch correction) is not possible with basic Web Audio nodes.
  // We use detune which affects speed slightly, giving a classic "tape" or "chipmunk/monster" effect.
  activeSource.detune.value = effects.pitch;

  // Chain Setup
  let currentOutput: AudioNode = activeSource;

  // 2. Robotic (Ring Modulator Simulation)
  if (effects.robotic) {
    const oscillator = ctx.createOscillator();
    oscillator.type = 'square';
    oscillator.frequency.value = 50; // Low frequency for "Dalek" sound
    oscillator.start();

    const ringGain = ctx.createGain();
    ringGain.gain.value = 0.0; // Modulate amplitude from 0 to 1

    const dryGain = ctx.createGain(); // Dry signal path
    dryGain.gain.value = 0.5;

    const wetGain = ctx.createGain(); // Wet signal path
    wetGain.gain.value = 0.8;
    
    // Connect osc to gain gain to create modulation
    // This is a simplified AM synthesis
    const vca = ctx.createGain();
    vca.gain.value = 0;
    oscillator.connect(vca.gain); 
    
    // Actually, simpler Ring Mod: Source -> Gain. Gain.gain controlled by Osc.
    const modulator = ctx.createGain();
    modulator.gain.value = 1.0;
    oscillator.connect(modulator.gain);
    
    currentOutput.connect(modulator);
    
    // We need to blend dry/wet or it's unintelligible
    const merger = ctx.createChannelMerger(1); // Simplified flow
    // Re-route for clarity:
    // Source -> Split -> Dry
    // Source -> Modulator -> Wet
    
    // Since direct ring mod is harsh, let's just use the modulator as the output for "Robotic"
    currentOutput = modulator;
  }

  // 3. Distortion
  if (effects.distortion > 0) {
    const distortionNode = ctx.createWaveShaper();
    distortionNode.curve = makeDistortionCurve(effects.distortion);
    distortionNode.oversample = '4x';
    currentOutput.connect(distortionNode);
    currentOutput = distortionNode;
  }

  // 4. Delay
  if (effects.delay > 0) {
    const delayNode = ctx.createDelay();
    delayNode.delayTime.value = 0.3; // 300ms
    
    const feedbackNode = ctx.createGain();
    feedbackNode.gain.value = 0.4; // Decay

    const delayGain = ctx.createGain();
    delayGain.gain.value = effects.delay;

    const dryDelay = ctx.createGain();
    dryDelay.gain.value = 1 - (effects.delay * 0.5);

    // Split paths
    currentOutput.connect(delayNode);
    delayNode.connect(feedbackNode);
    feedbackNode.connect(delayNode); // Loop

    delayNode.connect(delayGain);
    currentOutput.connect(dryDelay);

    // Merge
    const merger = ctx.createGain();
    delayGain.connect(merger);
    dryDelay.connect(merger);
    currentOutput = merger;
  }

  // 5. Reverb (Convolver)
  if (effects.reverb > 0) {
    const convolver = ctx.createConvolver();
    // Cache IR if possible, but regenerating is fast enough for interaction
    convolver.buffer = createImpulseResponse(2.0, 2.0, false); 
    
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = effects.reverb;
    
    const dryReverb = ctx.createGain();
    dryReverb.gain.value = 1 - (effects.reverb * 0.4);

    currentOutput.connect(convolver);
    convolver.connect(reverbGain);
    currentOutput.connect(dryReverb);

    const merger = ctx.createGain();
    reverbGain.connect(merger);
    dryReverb.connect(merger);
    currentOutput = merger;
  }

  // Master Output
  masterGain = ctx.createGain();
  masterGain.gain.value = 1.0;
  currentOutput.connect(masterGain);
  masterGain.connect(ctx.destination);

  activeSource.onended = () => {
    onEnded();
  };

  activeSource.start();
};

export const stopAudio = () => {
  if (activeSource) {
    try {
      activeSource.stop();
    } catch(e) {}
    activeSource = null;
  }
};
