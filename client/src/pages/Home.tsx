import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, Gift, ListTodo, TrendingUp, Zap } from "lucide-react";
import { useState } from "react";
import { GalaxyShooter, GameBanner } from "@/components/GalaxyShooter";
import { toast } from "sonner";
import { getRankName, getProgressToNextRank, getPointsToNextRank } from "@shared/ranks";

export default function Home() {
  const { data: childrenList } = trpc.child.list.useQuery();
  const { data: rewards } = trpc.reward.list.useQuery();
  const { data: tasks } = trpc.task.list.useQuery();
  const { data: gameStats } = trpc.game.getStats.useQuery();
  
  const [isPlayingGame, setIsPlayingGame] = useState(false);
  
  const utils = trpc.useUtils();
  
  const earnCoinsMutation = trpc.game.earnCoins.useMutation({
    onSuccess: () => {
      utils.child.list.invalidate();
      utils.transaction.listAll.invalidate();
    },
  });
  
  const updateHighScoreMutation = trpc.game.updateHighScore.useMutation({
    onSuccess: () => {
      utils.game.getStats.invalidate();
    },
  });
  
  const firstChild = childrenList?.[0];
  const availableTasks = tasks?.filter(t => t.status === "available") || [];
  const availableRewards = rewards?.filter(r => r.isAvailable) || [];
  
  const stats = [
    {
      title: "Coin Balance",
      value: firstChild?.coinBalance || 0,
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
    // Update high score if needed
    if (score > (gameStats?.highScore || 0)) {
      await updateHighScoreMutation.mutateAsync({ score });
    }
    
    // Add earned coins to child's balance
    if (coinsEarned > 0 && firstChild) {
      await earnCoinsMutation.mutateAsync({
        childId: firstChild.id,
        score: score,
        coinsEarned: coinsEarned,
      });
      toast.success(`+${coinsEarned} coins earned from Galaxy Shooter!`);
    }
    
    setIsPlayingGame(false);
  };

  return (
    <Layout>
      <div className="space-y-8">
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

        {/* Rank Display */}
        {firstChild && (
          <Card className="pixel-border bg-gradient-to-r from-purple-900 to-indigo-900">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-yellow-300">
                {getRankName(firstChild.rating)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center text-muted-foreground">
                <p className="text-sm">Rating: {firstChild.rating}</p>
                <p className="text-xs mt-1">Points to next rank: {getPointsToNextRank(firstChild.rating)}</p>
              </div>
              <div className="w-full bg-black/30 rounded border border-yellow-400/30 h-4 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-yellow-400 to-yellow-300 transition-all duration-300"
                  style={{width: `${getProgressToNextRank(firstChild.rating)}%`}}
                />
              </div>
            </CardContent>
          </Card>
        )}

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
                {gameStats?.highScore ? (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Game High Score:</span>
                    <span className="text-yellow-500">{gameStats.highScore}</span>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
