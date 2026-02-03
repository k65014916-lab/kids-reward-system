import { useSound } from '@/contexts/SoundContext';
import { Button } from '@/components/ui/button';
import { Volume2, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export function SoundPermissionBanner() {
  const { soundsPermissionGranted, enableSounds } = useSound();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Show banner only if sounds are not yet enabled
    if (!soundsPermissionGranted) {
      setShowBanner(true);
    }
  }, [soundsPermissionGranted]);

  if (!showBanner) return null;

  return (
    <div className="fixed top-20 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/50 rounded-lg p-4 shadow-lg z-50 animate-in slide-in-from-top-2">
      <div className="flex items-start gap-3">
        <Volume2 className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <h3 className="font-bold text-sm text-cyan-300 mb-1">🎵 Включи звуки!</h3>
          <p className="text-xs text-cyan-200/80 mb-3">
            Нажми кнопку ниже, чтобы включить звуковые эффекты при выполнении задач и разблокировке достижений.
          </p>
          <Button
            onClick={() => {
              enableSounds();
              setShowBanner(false);
            }}
            size="sm"
            className="bg-cyan-500 hover:bg-cyan-600 text-black font-bold w-full"
          >
            Включить звуки
          </Button>
        </div>
        <button
          onClick={() => setShowBanner(false)}
          className="text-cyan-400/60 hover:text-cyan-400 transition-colors flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
