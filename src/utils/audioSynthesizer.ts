// Web Audio Synthesizer for Background Music & Voiceover Playback

let audioCtx: AudioContext | null = null;
let currentBgmNode: AudioNode | null = null;
let bgmGainNode: GainNode | null = null;
let isBgmPlaying = false;
let bgmTimer: number | null = null;

export function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Procedurally synthesizes rich cinematic ambient scores using Web Audio API
 */
export function playSynthesizedBgm(genre: 'cinematic' | 'suspense' | 'emotional' | 'synthwave' | 'action', volume = 30) {
  stopSynthesizedBgm();

  const ctx = getAudioContext();
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime((volume / 100) * 0.35, ctx.currentTime);
  masterGain.connect(ctx.destination);
  bgmGainNode = masterGain;

  const nodes: (OscillatorNode | AudioBufferSourceNode)[] = [];

  if (genre === 'suspense' || genre === 'cinematic') {
    // Deep cinematic drone chord (C2, G2, Eb3, Bb3)
    const freqs = [65.41, 98.00, 155.56, 233.08];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(f, ctx.currentTime);

      // Low pass filter for warmth
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320 + idx * 80, ctx.currentTime);

      // Slow LFO modulation
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.15 + idx * 0.05, ctx.currentTime);
      lfoGain.gain.setValueAtTime(60, ctx.currentTime);
      lfo.connect(filter.frequency);
      lfo.start();

      gain.gain.setValueAtTime(0.18 / (idx + 1), ctx.currentTime);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      osc.start();
      nodes.push(osc, lfo);
    });
  } else if (genre === 'emotional') {
    // Lush string pad (A2, E3, C4, G4)
    const freqs = [110.00, 164.81, 261.63, 392.00];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, ctx.currentTime);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      osc.start();
      nodes.push(osc);
    });
  } else {
    // Synthwave pulse
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130.81, ctx.currentTime); // C3
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start();
    nodes.push(osc);
  }

  isBgmPlaying = true;
  currentBgmNode = masterGain;
}

export function stopSynthesizedBgm() {
  if (bgmGainNode && audioCtx) {
    try {
      bgmGainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2);
    } catch (e) {
      // ignore
    }
  }
  if (bgmTimer) {
    clearTimeout(bgmTimer);
    bgmTimer = null;
  }
  isBgmPlaying = false;
}

export function setBgmVolume(volume: number) {
  if (bgmGainNode && audioCtx) {
    bgmGainNode.gain.setTargetAtTime((volume / 100) * 0.35, audioCtx.currentTime, 0.1);
  }
}

/**
 * Apply audio ducking to BGM while narrator voice is speaking
 */
export function duckBgm(duckAmountPercent: number) {
  if (bgmGainNode && audioCtx) {
    const factor = Math.max(0.05, 1 - duckAmountPercent / 100);
    const target = (30 / 100) * 0.35 * factor;
    bgmGainNode.gain.setTargetAtTime(target, audioCtx.currentTime, 0.1);
  }
}

export function unduckBgm() {
  if (bgmGainNode && audioCtx) {
    bgmGainNode.gain.setTargetAtTime(0.35 * 0.3, audioCtx.currentTime, 0.3);
  }
}

/**
 * Play PCM audio from Gemini TTS base64
 */
export async function playPcmBase64(base64Data: string, sampleRate = 24000): Promise<void> {
  const ctx = getAudioContext();
  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // Convert 16-bit PCM little-endian to Float32
  const numSamples = Math.floor(bytes.length / 2);
  const float32Array = new Float32Array(numSamples);
  const dataView = new DataView(bytes.buffer);

  for (let i = 0; i < numSamples; i++) {
    const int16 = dataView.getInt16(i * 2, true);
    float32Array[i] = int16 / 32768.0;
  }

  const audioBuffer = ctx.createBuffer(1, numSamples, sampleRate);
  audioBuffer.copyToChannel(float32Array, 0);

  const source = ctx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(ctx.destination);
  
  duckBgm(70);
  source.start();

  return new Promise((resolve) => {
    source.onended = () => {
      unduckBgm();
      resolve();
    };
  });
}

/**
 * Speak text using SpeechSynthesis (Burmese / English fallback)
 */
export function speakText(
  text: string,
  lang: 'my' | 'en',
  speed = 1.0,
  pitch = 1.0,
  onEnd?: () => void
): () => void {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported');
    onEnd?.();
    return () => {};
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = Math.max(0.7, Math.min(1.5, speed));
  utterance.pitch = Math.max(0.7, Math.min(1.4, pitch));
  
  // Choose voice if available
  const voices = window.speechSynthesis.getVoices();
  if (lang === 'my') {
    // Look for Burmese voice or Asian multilingual voice
    const myVoice = voices.find(v => v.lang.startsWith('my') || v.name.toLowerCase().includes('myanmar') || v.name.toLowerCase().includes('burmese'));
    if (myVoice) {
      utterance.voice = myVoice;
      utterance.lang = myVoice.lang;
    } else {
      utterance.lang = 'en-US'; // fallback
    }
  } else {
    const enVoice = voices.find(v => (v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Neural') || v.name.includes('Google')))) || voices.find(v => v.lang.startsWith('en'));
    if (enVoice) {
      utterance.voice = enVoice;
      utterance.lang = enVoice.lang;
    }
  }

  duckBgm(70);

  utterance.onend = () => {
    unduckBgm();
    onEnd?.();
  };
  utterance.onerror = () => {
    unduckBgm();
    onEnd?.();
  };

  window.speechSynthesis.speak(utterance);

  return () => {
    window.speechSynthesis.cancel();
    unduckBgm();
  };
}
