/**
 * Audio synthesis for sci-fi sound effects
 * Uses Web Audio API to generate sounds programmatically
 */

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
}

/**
 * Play energy surge sound - ascending frequency sweep
 * Used at the start of purchase animation
 */
export function playSurgeSound(duration: number = 0.5) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // Frequency sweep from 200Hz to 800Hz
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + duration);
    
    // Volume envelope
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + duration);
    
    osc.start(now);
    osc.stop(now + duration);
  } catch (e) {
    console.warn("Audio synthesis not available:", e);
  }
}

/**
 * Play digital chime sound - bright, resonant tone
 * Used for confirmation of purchase
 */
export function playChimeSound(delay: number = 0.3, duration: number = 0.5) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime + delay;
    
    // Main tone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    
    // Two frequencies for richer sound
    osc1.frequency.setValueAtTime(1046.5, now); // C6
    osc2.frequency.setValueAtTime(1318.5, now); // E6
    
    // Volume envelope - quick attack, slow decay
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + duration);
    
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
  } catch (e) {
    console.warn("Audio synthesis not available:", e);
  }
}

/**
 * Play wave expansion whoosh sound
 * Used when energy waves expand outward
 */
export function playWhooshSound(delay: number = 0.5, duration: number = 0.4) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime + delay;
    
    // Use noise for whoosh effect
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Generate white noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    
    source.buffer = buffer;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    
    // Filter to make it sound more whoosh-like
    filter.type = "highpass";
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(2000, now + duration);
    
    // Volume envelope
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    source.start(now);
    source.stop(now + duration);
  } catch (e) {
    console.warn("Audio synthesis not available:", e);
  }
}

/**
 * Play power-up sound - ascending tones
 * Used for energy wave pulses
 */
export function playPowerUpSound(delay: number = 0.5, duration: number = 0.3) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime + delay;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // Quick frequency sweep up
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + duration);
    
    // Quick attack, quick decay
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.02, now + duration);
    
    osc.start(now);
    osc.stop(now + duration);
  } catch (e) {
    console.warn("Audio synthesis not available:", e);
  }
}

/**
 * Play complete sci-fi sound sequence for purchase animation
 * Coordinates all sounds with proper timing
 */
export function playPurchaseSequence() {
  try {
    // Initial energy surge (0-0.5s)
    playSurgeSound(0.5);
    
    // Digital chime confirmation (0.3-0.8s)
    playChimeSound(0.3, 0.5);
    
    // Wave expansion whooshes
    playWhooshSound(0.5, 0.4);  // First wave
    playWhooshSound(1.0, 0.4);  // Second wave
    playWhooshSound(1.5, 0.4);  // Third wave
    playWhooshSound(2.0, 0.4);  // Fourth wave
    
    // Power-up pulses with waves
    playPowerUpSound(0.6, 0.3);
    playPowerUpSound(1.1, 0.3);
    playPowerUpSound(1.6, 0.3);
  } catch (e) {
    console.warn("Failed to play purchase sequence:", e);
  }
}

/**
 * Resume audio context if suspended (required by browser autoplay policy)
 */
export function resumeAudioContext() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      ctx.resume();
    }
  } catch (e) {
    console.warn("Failed to resume audio context:", e);
  }
}
