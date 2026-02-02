/**
 * Custom sound player for reward purchases and achievements
 * Plays custom sounds if available, falls back to default sounds
 */

export function playCustomSound(soundUrl: string | null | undefined) {
  if (!soundUrl) return;

  try {
    const audio = new Audio(soundUrl);
    audio.volume = 0.7;
    audio.play().catch((err) => {
      console.warn("Failed to play custom sound:", err);
    });
  } catch (error) {
    console.warn("Error creating audio element:", error);
  }
}

export function stopCustomSound(audio: HTMLAudioElement | null) {
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
}
