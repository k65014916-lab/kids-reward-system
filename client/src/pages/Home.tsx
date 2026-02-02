import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, Gift, ListTodo, TrendingUp, Zap } from "lucide-react";
import { useState } from "react";
import { GalaxyShooter, GameBanner } from "@/components/GalaxyShooter";
import { toast } from "sonner";
import { getRankName, getProgressToNextRank, getPointsToNextRank } from "@shared/ranks";
import { getCurrentAchievement, getProgressToNextAchievement, getPointsToNextAchievement } from "@shared/achievements";
import { AchievementsModal } from "@/components/AchievementsModal";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Home() {
  const { user } = useAuth();
  const { data: childrenList } = trpc.child.list.useQuery();
  const { data: rewards } = trpc.reward.list.useQuery();
  const [isPlayingGame, setIsPlayingGame] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  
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
    },
    {
      title: "Rating",
      value: firstChild?.rating || 0,
      icon: Zap,
      color: "text-yellow-400",
    },
    {
      title: "Available Tasks",
      value: availableTasks.length,
      icon: ListTodo,
      color: "text-primary",
    },
    {
      title: "Available Rewards",
      value: availableRewards.length,
      icon: Gift,
      color: "text-accent",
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
  };

  return (
    <Layout>
      <div className="space-y-8">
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
        {/* Welcome Section */}
        <div className="text-center space-y-4 pixel-float">
          <h1 className="text-4xl text-primary">
            WELCOME PLAYER!
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Complete tasks to earn coins and unlock awesome rewards. 
            Be responsible, honest, and careful to maximize your earnings!
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="pixel-border card-hover bg-card/50">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-3xl font-bold ${stat.color}`}>
                    {stat.value}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Galaxy Shooter Game Section */}
        <div className="w-full">
          {isPlayingGame ? (
            <div className="h-[500px] md:h-[600px]">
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

        {/* Recent Activity Preview */}
        {firstChild && (
          <Card className="pixel-border bg-card/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-secondary" />
                Your Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Achievement Progress */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground text-sm">Current Achievement:</span>
                    <span className="text-sm font-bold text-yellow-300">{getCurrentAchievement(firstChild.rating).icon} {getCurrentAchievement(firstChild.rating).name}</span>
                  </div>
                  <div className="w-full bg-black/30 rounded border border-yellow-400/30 h-2 overflow-hidden cursor-pointer hover:border-yellow-300 transition-colors" onClick={() => setShowAchievementsModal(true)}>
                    <div 
                      className="h-full bg-gradient-to-r from-yellow-400 to-yellow-300 transition-all duration-300"
                      style={{width: `${getProgressToNextAchievement(firstChild.rating)}%`}}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground text-right">{getPointsToNextAchievement(firstChild.rating)} points to next</div>
                </div>

                <hr className="border-border/50" />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Current Balance:</span>
                    <span className="coin-display">{firstChild.coinBalance} COINS</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tasks Available:</span>
                    <span className="text-primary">{availableTasks.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rewards in Store:</span>
                    <span className="text-accent">{availableRewards.length}</span>
                  </div>
                  {gameStats && (
                    <>
                      <hr className="border-border/30" />
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Kills:</span>
                        <span className="text-red-400 font-bold">💀 {gameStats.totalGamesPlayed * 5}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">High Score:</span>
                        <span className="text-yellow-400 font-bold">🏆 {gameStats.highScore}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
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
