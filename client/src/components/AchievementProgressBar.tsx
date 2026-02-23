import { useState } from "react";
import { getCurrentAchievement, getProgressToNextAchievement, getPointsToNextAchievement } from "@shared/achievements";
import { AchievementsModal } from "./AchievementsModal";

interface AchievementProgressBarProps {
  rating: number;
}

export function AchievementProgressBar({ rating }: AchievementProgressBarProps) {
  const [showModal, setShowModal] = useState(false);
  const current = getCurrentAchievement(rating);
  const pointsToNext = getPointsToNextAchievement(rating);

  return (
    <>
      <div 
        className="relative cursor-pointer group"
        onClick={() => setShowModal(true)}
      >
        {/* Wavy SVG divider */}
        <svg
          className="w-full h-20 text-blue-500 drop-shadow-lg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={1} />
            </linearGradient>
          </defs>
          <path
            d="M 0,60 Q 150,20 300,60 T 600,60 T 900,60 T 1200,60 L 1200,120 L 0,120 Z"
            fill="url(#waveGradient)"
            opacity="0.8"
          />
          <path
            d="M 0,70 Q 150,40 300,70 T 600,70 T 900,70 T 1200,70 L 1200,120 L 0,120 Z"
            fill="url(#waveGradient)"
            opacity="0.5"
          />
        </svg>
        
        {/* Achievement text overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-white drop-shadow-lg">
              {current.icon} {current.name}
            </div>
            <div className="text-xs text-white/80 drop-shadow-lg mt-1">
              {pointsToNext} points to next
            </div>
          </div>
        </div>
      </div>

      <AchievementsModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)}
        currentRating={rating}
      />
    </>
  );
}
