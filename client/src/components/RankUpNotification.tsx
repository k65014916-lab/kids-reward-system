import { useEffect, useState } from "react";
import { getRankName } from "@shared/ranks";

interface RankUpNotificationProps {
  rankIndex: number;
  isVisible: boolean;
  onClose: () => void;
}

export function RankUpNotification({ rankIndex, isVisible, onClose }: RankUpNotificationProps) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setAnimate(true);
      const timer = setTimeout(() => {
        setAnimate(false);
        setTimeout(onClose, 300);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible && !animate) return null;

  const rankName = getRankName(rankIndex);

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center pointer-events-none z-50 transition-opacity duration-300 ${
        animate ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Notification card */}
      <div
        className={`relative max-w-md w-full mx-4 bg-gradient-to-b from-purple-900 via-blue-900 to-purple-900 border-4 border-yellow-400 p-8 text-center transform transition-all duration-300 ${
          animate ? "scale-100 translate-y-0" : "scale-75 translate-y-8"
        }`}
        style={{
          boxShadow: animate
            ? "0 0 40px rgba(250, 204, 21, 0.8), 0 0 80px rgba(168, 85, 247, 0.6)"
            : "0 0 0px rgba(250, 204, 21, 0)",
        }}
      >
        {/* Decorative stars */}
        <div className="absolute top-2 left-4 text-2xl animate-pulse">⭐</div>
        <div className="absolute top-2 right-4 text-2xl animate-pulse">⭐</div>
        <div className="absolute bottom-2 left-4 text-2xl animate-pulse">✨</div>
        <div className="absolute bottom-2 right-4 text-2xl animate-pulse">✨</div>

        {/* Content */}
        <div className="space-y-4">
          <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-200 to-yellow-300 animate-pulse">
            🎉 УРОВЕНЬ ПОВЫШЕН! 🎉
          </div>

          <div className="text-3xl font-bold text-yellow-300 pixel-text">
            {rankName}
          </div>

          <div className="text-lg text-white/90 leading-relaxed">
            Поздравляем! Ты достиг нового ранга!
          </div>

          <div className="text-sm text-yellow-200 italic">
            Продолжай выполнять задания и расти дальше!
          </div>
        </div>

        {/* Bottom decoration */}
        <div className="mt-6 flex justify-center gap-2">
          <span className="text-2xl">🏆</span>
          <span className="text-2xl">⚔️</span>
          <span className="text-2xl">🏆</span>
        </div>
      </div>
    </div>
  );
}
