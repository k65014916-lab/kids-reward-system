import { useState } from "react";
import { getCurrentAchievement, getProgressToNextAchievement, getPointsToNextAchievement, ACHIEVEMENTS } from "@shared/achievements";
import { AchievementsModal } from "./AchievementsModal";

interface AchievementProgressBarProps {
  rating: number;
}

export function AchievementProgressBar({ rating }: AchievementProgressBarProps) {
  const [showModal, setShowModal] = useState(false);
  const current = getCurrentAchievement(rating);
  const progress = getProgressToNextAchievement(rating);
  const pointsToNext = getPointsToNextAchievement(rating);

  return (
    <>
      <div 
        className="h-1 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-500 cursor-pointer hover:h-1.5 transition-all duration-200 relative group"
        onClick={() => setShowModal(true)}
      >
        <div 
          className="h-full bg-gradient-to-r from-yellow-300 to-yellow-400 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
        
        {/* Tooltip on hover */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-10 bg-black/90 text-yellow-300 text-xs px-3 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
          {current.icon} {current.name} • {pointsToNext} points to next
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
