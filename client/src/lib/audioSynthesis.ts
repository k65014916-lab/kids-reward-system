/**
 * Audio synthesis for celebratory sound effects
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
 * Play triumphant fanfare - ascending major chord
 * Used at the start of achievement animation
 */
export function playFanfareSound(duration: number = 0.6) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Create three oscillators for major chord (C-E-G)
    const osc1 = ctx.createOscillator(); // C5 (261.63 Hz)
    const osc2 = ctx.createOscillator(); // E5 (329.63 Hz)
    const osc3 = ctx.createOscillator(); // G5 (392 Hz)
    const gain = ctx.createGain();
    
    osc1.connect(gain);
    osc2.connect(gain);
    osc3.connect(gain);
    gain.connect(ctx.destination);
    
    // Set frequencies for major chord
    osc1.frequency.setValueAtTime(261.63, now);
    osc2.frequency.setValueAtTime(329.63, now);
    osc3.frequency.setValueAtTime(392, now);
    
    // Volume envelope - quick attack, medium decay
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.1, now + duration);
    
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
    osc3.stop(now + duration);
  } catch (e) {
    console.warn("Audio synthesis not available:", e);
  }
}

/**
 * Play sparkle/twinkle sound - high frequency burst
 * Used for confetti and celebratory moments
 */
export function playSparkleSound(delay: number = 0.2, duration: number = 0.3) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime + delay;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // High frequency sparkle (C7 - 2093 Hz)
    osc.frequency.setValueAtTime(2093, now);
    osc.frequency.exponentialRampToValueAtTime(3000, now + duration * 0.7);
    
    // Quick attack, quick decay
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    osc.start(now);
    osc.stop(now + duration);
  } catch (e) {
    console.warn("Audio synthesis not available:", e);
  }
}

/**
 * Play confetti burst sound - cheerful upward sweep
 * Used when confetti explodes
 */
export function playConfettiBurstSound(delay: number = 0.3, duration: number = 0.4) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime + delay;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // Cheerful upward sweep (G4 to G5)
    osc.frequency.setValueAtTime(392, now);
    osc.frequency.exponentialRampToValueAtTime(784, now + duration);
    
    // Volume envelope
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + duration);
    
    osc.start(now);
    osc.stop(now + duration);
  } catch (e) {
    console.warn("Audio synthesis not available:", e);
  }
}

/**
 * Play success bell - pleasant resonant tone
 * Used for confirmation and celebration
 */
export function playSuccessBellSound(delay: number = 0.5, duration: number = 0.8) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime + delay;
    
    // Create multiple oscillators for bell-like sound
    const osc1 = ctx.createOscillator(); // Fundamental
    const osc2 = ctx.createOscillator(); // Harmonic
    const osc3 = ctx.createOscillator(); // Overtone
    const gain = ctx.createGain();
    
    osc1.connect(gain);
    osc2.connect(gain);
    osc3.connect(gain);
    gain.connect(ctx.destination);
    
    // Bell frequencies (D5, A5, D6)
    osc1.frequency.setValueAtTime(587.33, now);
    osc2.frequency.setValueAtTime(880, now);
    osc3.frequency.setValueAtTime(1174.66, now);
    
    // Volume envelope - slow decay for bell resonance
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.02, now + duration);
    
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
    osc3.stop(now + duration);
  } catch (e) {
    console.warn("Audio synthesis not available:", e);
  }
}

/**
 * Play celebratory chime cascade - descending tones
 * Used for achievement unlocks
 */
export function playChimeCascadeSound(delay: number = 0.1) {
  try {
    // Play a cascade of chimes descending
    const frequencies = [1046.5, 932.33, 830.61, 739.99]; // C6, A5, G#5, F#5
    
    frequencies.forEach((freq, index) => {
      const ctx = getAudioContext();
      const now = ctx.currentTime + delay + (index * 0.1);
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(freq, now);
      
      // Each chime gets shorter
      const duration = 0.4 - (index * 0.08);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.05, now + duration);
      
      osc.start(now);
      osc.stop(now + duration);
    });
  } catch (e) {
    console.warn("Audio synthesis not available:", e);
  }
}

/**
 * Play complete celebratory sequence for achievement animation
 * Coordinates all sounds with proper timing for festive feel
 */
export function playAchievementSequence() {
  try {
    // Triumphant fanfare at start (0-0.6s)
    playFanfareSound(0.6);
    
    // Success bell confirmation (0.5-1.3s)
    playSuccessBellSound(0.5, 0.8);
    
    // Chime cascade for achievement (0.1-0.5s)
    playChimeCascadeSound(0.1);
    
    // Sparkle sounds for confetti
    playSparkleSound(0.3, 0.3);
    playSparkleSound(0.6, 0.3);
    playSparkleSound(0.9, 0.3);
    playSparkleSound(1.2, 0.3);
    
    // Confetti burst sounds
    playConfettiBurstSound(0.4, 0.4);
    playConfettiBurstSound(1.0, 0.4);
    playConfettiBurstSound(1.6, 0.4);
  } catch (e) {
    console.warn("Failed to play achievement sequence:", e);
  }
}

/**
 * Play celebratory purchase sequence - festive version
 * Used for reward purchases with confetti
 */
export function playPurchaseSequence() {
  try {
    // Triumphant fanfare (0-0.6s)
    playFanfareSound(0.6);
    
    // Chime cascade (0.1-0.5s)
    playChimeCascadeSound(0.1);
    
    // Sparkle sounds for confetti
    playSparkleSound(0.4, 0.3);
    playSparkleSound(0.7, 0.3);
    playSparkleSound(1.0, 0.3);
    playSparkleSound(1.3, 0.3);
    
    // Confetti burst sounds
    playConfettiBurstSound(0.5, 0.4);
    playConfettiBurstSound(1.1, 0.4);
    playConfettiBurstSound(1.7, 0.4);
    
    // Success bell at end (0.8-1.6s)
    playSuccessBellSound(0.8, 0.8);
  } catch (e) {
    console.warn("Failed to play purchase sequence:", e);
  }
}

/**
 * Play celebratory sequence for task completion
 * Similar to purchase but with slightly different timing and emphasis
 */
export function playTaskCompletionSequence() {
  try {
    // Triumphant fanfare at start (0-0.6s)
    playFanfareSound(0.6);
    
    // Chime cascade for task completion (0.1-0.5s)
    playChimeCascadeSound(0.1);
    
    // Sparkle sounds for confetti
    playSparkleSound(0.3, 0.3);
    playSparkleSound(0.6, 0.3);
    playSparkleSound(0.9, 0.3);
    playSparkleSound(1.2, 0.3);
    
    // Confetti burst sounds
    playConfettiBurstSound(0.4, 0.4);
    playConfettiBurstSound(1.0, 0.4);
    playConfettiBurstSound(1.6, 0.4);
    
    // Success bell at end (0.8-1.6s)
    playSuccessBellSound(0.8, 0.8);
  } catch (e) {
    console.warn("Failed to play task completion sequence:", e);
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
