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
  
  const stats = [
    {
      title: "Coin Balance",
      value: isChildUser ? (firstChild?.coinBalance || 0) : 0,
      icon: Coins,
      color: "text-[oklch(0.75_0.20_60)]",
      onClick: () => navigate("/rewards"),
    },
    {
      title: "Rating",
      value: firstChild?.rating || 0,
      icon: Zap,
      color: "text-yellow-400",
      onClick: () => navigate("/profile"),
    },
    {
      title: "Available Tasks",
      value: availableTasks.length,
      icon: ListTodo,
      color: "text-primary",
      onClick: () => navigate("/tasks"),
    },
    {
      title: "Available Rewards",
      value: availableRewards.length,
      icon: Gift,
      color: "text-accent",
      onClick: () => navigate("/rewards"),
    },
  ];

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

        {/* Stats Grid - Clickable Cards - MOVED DOWN - Always visible, pushed down on mobile when playing */}
        <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 transition-all duration-300 ${isMobile && isPlayingGame ? 'mt-4' : ''}`}>
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <button
                key={index}
                onClick={stat.onClick}
                className="text-left transition-all hover:scale-105 focus:outline-none"
              >
                <Card className="pixel-border card-hover bg-card/50 cursor-pointer h-full hover:shadow-lg hover:shadow-primary/50 transition-all">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </CardTitle>
                    <Icon className={`w-4 h-4 md:w-5 md:h-5 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl md:text-3xl font-bold ${stat.color}`}>
                      {stat.value}
                    </div>
                  </CardContent>
                </Card>
              </button>
            );
          })}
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
