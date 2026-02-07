import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, Gift, ListTodo, Zap } from "lucide-react";
import { useState, useEffect } from "react";
import { GalaxyShooter, GameBanner } from "@/components/GalaxyShooter";
import { toast } from "sonner";
import { getRankName, getProgressToNextRank, getPointsToNextRank } from "@shared/ranks";
import { AchievementsModal } from "@/components/AchievementsModal";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";

export default function Home() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: childrenList } = trpc.child.list.useQuery();
  const { data: rewards } = trpc.reward.list.useQuery();
  const [isPlayingGame, setIsPlayingGame] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  
  // Track window size for responsive game
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const utils = trpc.useUtils();
  
  const { data: gameStats } = trpc.game.getStats.useQuery();
  
  const earnCoinsMutation = trpc.game.earnCoins.useMutation({
    onSuccess: () => {
      utils.child.list.invalidate();
      utils.transaction.listAll.invalidate();
      utils.task.listByChild.invalidate();
    },
  });
  
  const updateHighScoreMutation = trpc.game.updateHighScore.useMutation({
    onSuccess: () => {
      utils.game.getStats.invalidate();
    },
  });
  
  const isChildUser = user?.status === 'child';
  const selectedChild = isChildUser 
    ? childrenList?.[0]
    : (selectedChildId ? childrenList?.find(c => c.id === selectedChildId) : childrenList?.[0]);
  const { data: tasks } = trpc.task.listByChild.useQuery(
    { childId: selectedChild?.id || 0 },
    { enabled: !!selectedChild?.id }
  );
  const firstChild = selectedChild;
  const availableTasks = tasks?.filter(t => t.status === "available") || [];
  const availableRewards = rewards?.filter(r => r.isAvailable) || [];

  const handleGameEnd = async (score: number, coinsEarned: number) => {
    if (score > (gameStats?.highScore || 0)) {
      await updateHighScoreMutation.mutateAsync({ score });
    }
    
    if (coinsEarned > 0 && firstChild && isChildUser) {
      await earnCoinsMutation.mutateAsync({
        childId: firstChild.id,
        score: score,
        coinsEarned: coinsEarned,
      });
      toast.success(`+${coinsEarned} coins earned from Galaxy Shooter!`);
      utils.child.list.invalidate();
    }
    
    // Show Game Over screen for 3 seconds before closing
    setTimeout(() => {
      setIsPlayingGame(false);
    }, 3000);
  };

  return (
    <Layout>
      <div className="space-y-4 md:space-y-8">
        {/* Welcome Section - Centered - Responsive */}
        <div className="text-center space-y-2 md:space-y-4 pixel-float py-4 md:py-8">
          <h1 className="text-2xl md:text-5xl font-bold text-primary">
            WELCOME PLAYER!
          </h1>
          <p className="text-xs md:text-base text-muted-foreground max-w-2xl mx-auto">
            Complete tasks to earn coins and unlock awesome rewards. 
            Be responsible, honest, and careful to maximize your earnings!
          </p>
        </div>

        {childrenList && childrenList.length > 1 && (
          <Card className="pixel-border bg-gradient-to-r from-purple-900/20 to-blue-900/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-sm font-semibold">👨‍👧 Select Child:</span>
                <div className="flex gap-2 flex-wrap">
                  {childrenList.map(child => (
                    <button
                      key={child.id}
                      onClick={() => setSelectedChildId(child.id)}
                      className={`px-4 py-2 rounded border-2 transition-all ${
                        (selectedChildId === child.id || (!selectedChildId && childrenList[0]?.id === child.id))
                          ? 'border-primary bg-primary/20 text-primary font-bold'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {child.name}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Galaxy Shooter Game Section - MOVED UP - Responsive */}
        <div className="w-full">
          {isPlayingGame ? (
            <div className="w-full" style={{ aspectRatio: isMobile ? '16/9' : '4/3', minHeight: isMobile ? '225px' : '300px' }}>
              <GalaxyShooter 
                onGameEnd={handleGameEnd}
                highScore={gameStats?.highScore || 0}
              />
            </div>
          ) : (
            <GameBanner 
              onPlay={() => setIsPlayingGame(true)}
              highScore={gameStats?.highScore || 0}
            />
          )}
        </div>

        {/* Compact Info Panel - 4 rows below game */}
        <div className="space-y-2 mt-4 px-4 md:px-0">
          {/* Row 1: Rank Progress */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-primary min-w-[60px]">RANK:</span>
            <div className="flex-1 bg-border rounded h-6 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                style={{ width: `${getProgressToNextRank(firstChild?.rating || 0) * 100}%` }}
              />
            </div>
            <span className="text-xs font-bold text-primary min-w-[80px] text-right">
              {getRankName(firstChild?.rating || 0)}
            </span>
          </div>
          
          {/* Row 2: Rating Progress */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-yellow-400 min-w-[60px]">RATING:</span>
            <div className="flex-1 bg-border rounded h-6 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 transition-all duration-300"
                style={{ width: `${Math.min((firstChild?.rating || 0) / 100 * 100, 100)}%` }}
              />
            </div>
            <span className="text-xs font-bold text-yellow-400 min-w-[40px] text-right">
              {firstChild?.rating || 0}
            </span>
          </div>
          
          {/* Row 3: Available Tasks */}
          <div className="flex items-center gap-3 text-xs">
            <span className="font-bold text-primary min-w-[60px]">TASKS:</span>
            <span className="text-muted-foreground">{availableTasks.length} available</span>
          </div>
          
          {/* Row 4: Available Rewards */}
          <div className="flex items-center gap-3 text-xs">
            <span className="font-bold text-accent min-w-[60px]">REWARDS:</span>
            <span className="text-muted-foreground">{availableRewards.length} available</span>
          </div>
        </div>

        
        {/* Achievements Modal */}
        {firstChild && (
          <AchievementsModal
            isOpen={showAchievementsModal}
            onClose={() => setShowAchievementsModal(false)}
            currentRating={firstChild.rating}
          />
        )}
      </div>
    </Layout>
  );
}
