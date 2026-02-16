import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Sparkles } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';

interface TreasureChestProps {
  chest: {
    id: number;
    imageUrl: string;
    customSoundUrl?: string | null;
  } | null;
}

export function TreasureChest({ chest }: TreasureChestProps) {
  const { user } = useAuth();
  const { data: childrenList } = trpc.child.list.useQuery();
  const { data: currentChildProfile } = trpc.child.getProfile.useQuery();
  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [revealedImage, setRevealedImage] = useState<string | null>(null);
  const openMutation = trpc.treasureChest.open.useMutation();
  const utils = trpc.useUtils();
  
  // Get the child profile - either current user (if child) or first child (if parent)
  const isChildUser = user?.status === 'child';
  const childProfile = isChildUser ? currentChildProfile : childrenList?.[0];

  const playSound = (soundUrl?: string | null) => {
    const audio = new Audio(soundUrl || '/chest-open.mp3');
    audio.play().catch(() => {
      // Silently fail if sound doesn't play
    });
  };

  const handleChestClick = async () => {
    if (!chest || isOpening || isOpened || !childProfile) return;

    setIsOpening(true);
    
    try {
      const result = await openMutation.mutateAsync({ chestId: chest.id, childId: childProfile.id });
      
      // Play sound
      playSound(result.soundUrl || chest.customSoundUrl);
      
      // Animate opening
      setTimeout(() => {
        setRevealedImage(result.imageUrl);
        setIsOpened(true);
        // Invalidate treasure chest query to refresh (will hide chest after opening)
        utils.treasureChest.getActive.invalidate();
      }, 600);
    } catch (error) {
      console.error('Failed to open chest:', error);
    } finally {
      setIsOpening(false);
    }
  };

  if (!chest) {
    return null;
  }
  
  // Don't render if we don't have child profile yet (still loading)
  if (!childProfile) {
    return null;
  }

  return (
    <div className="flex flex-col items-center justify-center py-8">
      {!isOpened ? (
        <div className="relative">
          {/* Chest Container */}
          <button
            onClick={handleChestClick}
            disabled={isOpening || isOpened || !childProfile}
            className={`relative w-32 h-32 transition-all duration-300 ${
              isOpening ? 'animate-bounce' : 'hover:scale-110'
            } ${!childProfile ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {/* Chest SVG */}
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full"
              style={{
                filter: isOpening ? 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.8))' : 'none',
                transform: isOpening ? 'scaleY(0.95)' : 'scaleY(1)',
                transition: 'all 0.3s ease',
              }}
            >
              {/* Chest body */}
              <rect x="30" y="80" width="140" height="80" rx="10" fill="#8B4513" stroke="#654321" strokeWidth="2" />
              
              {/* Chest top/lid */}
              <ellipse cx="100" cy="80" rx="70" ry="20" fill="#A0522D" stroke="#654321" strokeWidth="2" />
              
              {/* Lid (opening animation) */}
              <g
                style={{
                  transformOrigin: '100px 80px',
                  transform: isOpening ? 'rotateX(90deg)' : 'rotateX(0deg)',
                  transition: 'transform 0.6s ease-out',
                } as React.CSSProperties}
              >
                <ellipse cx="100" cy="80" rx="70" ry="20" fill="#CD853F" stroke="#654321" strokeWidth="2" />
                <path d="M 30 80 Q 30 60 100 50 Q 170 60 170 80" fill="#D2691E" stroke="#654321" strokeWidth="1" />
              </g>

              {/* Gold details */}
              <circle cx="100" cy="130" r="8" fill="#FFD700" />
              <rect x="50" y="120" width="15" height="20" fill="#FFD700" rx="2" />
              <rect x="135" y="120" width="15" height="20" fill="#FFD700" rx="2" />
            </svg>

            {/* Golden glow effect */}
            {isOpening && (
              <div className="absolute inset-0 animate-pulse">
                <div className="w-full h-full rounded-full bg-yellow-400 opacity-30 blur-xl" />
              </div>
            )}

            {/* Sparkles */}
            {isOpening && (
              <>
                <Sparkles className="absolute top-0 left-0 w-8 h-8 text-yellow-400 animate-spin" />
                <Sparkles className="absolute top-0 right-0 w-8 h-8 text-yellow-300 animate-spin" style={{ animationDirection: 'reverse' }} />
                <Sparkles className="absolute bottom-0 left-1/2 w-8 h-8 text-yellow-400 animate-bounce" />
              </>
            )}
          </button>

          {!isOpened && (
            <p className="mt-4 text-center text-sm font-semibold text-yellow-600 animate-pulse">
              Click to open!
            </p>
          )}
        </div>
      ) : (
        /* Revealed Image */
        <div className="relative w-full max-w-md">
          <div className="relative rounded-lg overflow-hidden shadow-2xl border-4 border-yellow-400 animate-in fade-in zoom-in duration-500">
            <img
              src={revealedImage || ''}
              alt="Treasure"
              className="w-full h-auto"
            />
            
            {/* Confetti effect */}
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 0.5}s`,
                    animation: `bounce 2s infinite, float-up 2s ease-out`,
                  }}
                />
              ))}
            </div>
          </div>

          <p className="mt-4 text-center text-lg font-bold text-yellow-600">
            🎉 You found treasure! 🎉
          </p>
        </div>
      )}

      <style>{`
        @keyframes float-up {
          to {
            transform: translateY(-200px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
