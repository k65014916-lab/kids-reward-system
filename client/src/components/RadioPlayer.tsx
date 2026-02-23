import { useState, useEffect, useRef } from "react";
import { Music, Volume2, VolumeX } from "lucide-react";

export function RadioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [showVolume, setShowVolume] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Radio Record stream URLs (multiple fallbacks)
  const RADIO_RECORD_URLS = [
    "https://air.radiorecord.ru:443/rr_320",
    "https://air2.radiorecord.ru:443/rr_320",
    "http://air.radiorecord.ru:80/rr_320",
    "https://radiorecord.ru/stream",
  ];
  const [currentUrlIndex, setCurrentUrlIndex] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch((err) => {
        console.warn("Failed to play radio:", err);
        setError(`Failed to play: ${err.message}`);
        setIsPlaying(false);
        
        // Try next URL if available
        if (currentUrlIndex < RADIO_RECORD_URLS.length - 1) {
          setCurrentUrlIndex(currentUrlIndex + 1);
        }
      });
    } else {
      audio.pause();
      setError(null);
    }
  }, [isPlaying, currentUrlIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleVolume = () => {
    setShowVolume(!showVolume);
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={RADIO_RECORD_URLS[currentUrlIndex]}
        crossOrigin="anonymous"
        onError={(e) => {
          console.error("Failed to load radio stream:", e);
          setError("Stream error - trying alternative...");
          setIsPlaying(false);
          
          // Try next URL
          if (currentUrlIndex < RADIO_RECORD_URLS.length - 1) {
            setCurrentUrlIndex(currentUrlIndex + 1);
          } else {
            setError("Unable to connect to Radio Record");
          }
        }}
        onCanPlay={() => setError(null)}
      />

      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
        {/* Volume Control */}
        {showVolume && (
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2 shadow-lg animate-in fade-in slide-in-from-right-2 duration-200">
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-20 h-1 cursor-pointer"
            />
            <span className="text-xs text-muted-foreground min-w-[2rem]">
              {Math.round(volume * 100)}%
            </span>
          </div>
        )}

        {/* Volume Toggle Button */}
        <button
          onClick={toggleVolume}
          className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors border border-primary/30"
          title="Громкость"
          aria-label="Toggle volume"
        >
          {volume > 0 ? (
            <Volume2 className="w-4 h-4 text-primary" />
          ) : (
            <VolumeX className="w-4 h-4 text-primary" />
          )}
        </button>

        {/* Play Button */}
        <button
          onClick={togglePlayback}
          className={`p-2 rounded-lg transition-all border ${
            isPlaying
              ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/50"
              : "bg-card hover:bg-accent border-border hover:border-accent"
          }`}
          title={isPlaying ? "Остановить Radio Record" : "Включить Radio Record"}
          aria-label={isPlaying ? "Stop radio" : "Play radio"}
        >
          <Music className="w-4 h-4" />
        </button>

        {/* Status Indicator */}
        {isPlaying && (
          <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 rounded-lg border border-primary/30 animate-pulse">
            <div className="w-2 h-2 bg-primary rounded-full" />
            <span className="text-xs text-primary font-semibold">Radio Record</span>
          </div>
        )}

        {/* Error Indicator */}
        {error && (
          <div className="text-xs text-destructive bg-destructive/10 px-2 py-1 rounded-lg border border-destructive/30 max-w-[150px] truncate">
            {error}
          </div>
        )}
      </div>
    </>
  );
}
