import { useState } from 'react';
import { Card } from '@/components/ui/card';

interface AchievementBadgeProps {
  icon: string;
  title: string;
  description?: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  isUnlocked: boolean;
  unlockedAt?: Date;
}

const rarityColors = {
  common: 'from-gray-400 to-gray-600 border-gray-500',
  uncommon: 'from-green-400 to-green-600 border-green-500',
  rare: 'from-blue-400 to-blue-600 border-blue-500',
  epic: 'from-purple-400 to-purple-600 border-purple-500',
  legendary: 'from-yellow-400 to-yellow-600 border-yellow-500',
};

const rarityGlow = {
  common: 'shadow-gray-500/50',
  uncommon: 'shadow-green-500/50',
  rare: 'shadow-blue-500/50',
  epic: 'shadow-purple-500/50',
  legendary: 'shadow-yellow-500/50',
};

export function AchievementBadge({
  icon,
  title,
  description,
  rarity,
  isUnlocked,
  unlockedAt,
}: AchievementBadgeProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card
        className={`
          w-24 h-24 flex flex-col items-center justify-center cursor-pointer
          transition-all duration-300 transform
          ${isUnlocked
            ? `bg-gradient-to-br ${rarityColors[rarity]} border-2 shadow-lg ${rarityGlow[rarity]} ${isHovered ? 'scale-110 shadow-2xl' : ''}`
            : 'bg-gray-800 border-2 border-gray-600 opacity-50 grayscale'
          }
        `}
      >
        <div className={`text-4xl ${isUnlocked ? 'animate-pulse' : ''}`}>
          {icon}
        </div>
      </Card>

      {isHovered && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 z-50">
          <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg border border-gray-700 whitespace-nowrap text-sm">
            <div className="font-bold">{title}</div>
            {description && <div className="text-xs text-gray-300">{description}</div>}
            {isUnlocked && unlockedAt && (
              <div className="text-xs text-gray-400 mt-1">
                {new Date(unlockedAt).toLocaleDateString()}
              </div>
            )}
            {!isUnlocked && (
              <div className="text-xs text-yellow-300 mt-1">Locked</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
