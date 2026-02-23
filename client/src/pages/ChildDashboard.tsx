import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Coins, TrendingUp, ListTodo, Award, Zap, Trophy } from "lucide-react";
import Layout from "@/components/Layout";
import { getRankName, getProgressToNextRank, getPointsToNextRank } from "@shared/ranks";
import { getCurrentAchievement, getProgressToNextAchievement, getPointsToNextAchievement } from "@shared/achievements";
import { AchievementsModal } from "@/components/AchievementsModal";
import { RankUpNotification } from "@/components/RankUpNotification";
import { AchievementsPanel } from "@/components/AchievementsPanel";
import { useState, useEffect } from "react";

export default function ChildDashboard() {
  const { data: childrenList } = trpc.child.list.useQuery();
  const { data: rewards } = trpc.reward.list.useQuery();
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [rankUpNotification, setRankUpNotification] = useState<{ show: boolean; rankIndex: number }>({ show: false, rankIndex: 0 });
  const [previousRank, setPreviousRank] = useState<number | null>(null);
  
  const selectedChild = selectedChildId ? childrenList?.find(c => c.id === selectedChildId) : childrenList?.[0];

  useEffect(() => {
    if (selectedChild && previousRank !== null && selectedChild.rank > previousRank) {
      setRankUpNotification({ show: true, rankIndex: selectedChild.rank });
    }
    if (selectedChild) {
      setPreviousRank(selectedChild.rank);
    }
  }, [selectedChild?.rank]);
  
  const { data: tasks } = trpc.task.listByChild.useQuery(
    { childId: selectedChild?.id || 0 },
    { enabled: !!selectedChild?.id }
  );

  const { data: gameStats } = trpc.game.getStats.useQuery();
  
  const { data: allAchievements } = trpc.achievement.list.useQuery();
  const { data: childAchievements } = trpc.achievement.getChildAchievements.useQuery(
    { childId: selectedChild?.id || 0 },
    { enabled: !!selectedChild?.id }
  );

  const completedTasks = tasks?.filter(t => t.status === "verified") || [];
  const pendingTasks = tasks?.filter(t => t.status === "completed") || [];
  const availableTasks = tasks?.filter(t => t.status === "available") || [];
  const availableRewards = rewards?.filter(r => r.isAvailable) || [];

  const rankName = getRankName(selectedChild?.rank || 0);
  const progressToNext = getProgressToNextRank(selectedChild?.rating || 0);
  const pointsToNext = getPointsToNextRank(selectedChild?.rating || 0);

  return (
    <Layout>
      <RankUpNotification
        rankIndex={rankUpNotification.rankIndex}
        isVisible={rankUpNotification.show}
        onClose={() => setRankUpNotification({ show: false, rankIndex: 0 })}
      />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary">👤 MY PROFILE</h1>
            <p className="text-muted-foreground">Your progress and achievements</p>
          </div>
        </div>

        {/* Child Selection */}
        {childrenList && childrenList.length > 1 && (
          <Card className="pixel-border">
            <CardContent className="pt-6">
              <div className="flex gap-2 flex-wrap">
                {childrenList.map(child => (
                  <Button
                    key={child.id}
                    variant={selectedChildId === child.id ? "default" : "outline"}
                    onClick={() => {
                      setSelectedChildId(child.id);
                      setPreviousRank(child.rank);
                    }}
                  >
                    {child.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Coins className="w-4 h-4" />
                Coin Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-yellow-400">{selectedChild?.coinBalance || 0}</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                Rank
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-400">{rankName}</p>
              <p className="text-xs text-muted-foreground mt-2">Level {selectedChild?.rank || 0}</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Rating
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-400">{selectedChild?.rating || 0}</p>
              <p className="text-xs text-muted-foreground mt-2">{pointsToNext} to next rank</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full bg-gray-700 rounded h-2 mb-2">
                <div 
                  className="bg-green-400 h-2 rounded transition-all"
                  style={{ width: `${Math.min(progressToNext * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">{Math.round(progressToNext * 100)}% to next</p>
            </CardContent>
          </Card>
        </div>

        {/* Task Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <ListTodo className="w-4 h-4" />
                Available Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-400">{availableTasks.length}</p>
              <p className="text-xs text-muted-foreground mt-2">Ready to complete</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Award className="w-4 h-4" />
                Pending Approval
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-yellow-400">{pendingTasks.length}</p>
              <p className="text-xs text-muted-foreground mt-2">Awaiting parent review</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-400">{completedTasks.length}</p>
              <p className="text-xs text-muted-foreground mt-2">Verified by parent</p>
            </CardContent>
          </Card>
        </div>

        {/* Game Statistics */}
        {gameStats && (
          <Card className="pixel-border border-purple-500/50 bg-purple-500/5">
            <CardHeader>
              <CardTitle className="text-lg">🎮 GAME STATS</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">High Score</p>
                <p className="text-2xl font-bold text-yellow-400">{gameStats.highScore || 0}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Games Played</p>
                <p className="text-2xl font-bold text-blue-400">{gameStats.totalGamesPlayed || 0}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* YOUR PROGRESS Section */}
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
                  <span className="text-sm font-bold text-yellow-300">
                    {getCurrentAchievement(selectedChild?.rating || 0).icon} {getCurrentAchievement(selectedChild?.rating || 0).name}
                  </span>
                </div>
                <div 
                  className="w-full bg-black/30 rounded border border-yellow-400/30 h-2 overflow-hidden cursor-pointer hover:border-yellow-300 transition-colors"
                  onClick={() => setShowAchievementsModal(true)}
                >
                  <div 
                    className="h-full bg-gradient-to-r from-yellow-400 to-yellow-300 transition-all duration-300"
                    style={{width: `${getProgressToNextAchievement(selectedChild?.rating || 0)}%`}}
                  />
                </div>
                <div className="text-xs text-muted-foreground text-right">
                  {getPointsToNextAchievement(selectedChild?.rating || 0)} points to next
                </div>
              </div>

              <hr className="border-border/50" />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current Balance:</span>
                  <span className="coin-display">{selectedChild?.coinBalance} COINS</span>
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
                      <span className="text-muted-foreground">High Score:</span>
                      <span className="text-yellow-400 font-bold">🏆 {gameStats.highScore}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Achievements Modal */}
        {selectedChild && (
          <AchievementsModal
            isOpen={showAchievementsModal}
            onClose={() => setShowAchievementsModal(false)}
            currentRating={selectedChild.rating}
          />
        )}

        {/* Task History */}
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="text-lg">📋 TASK HISTORY</CardTitle>
            <p className="text-xs text-muted-foreground">Your completed tasks</p>
          </CardHeader>
          <CardContent>
            {completedTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No completed tasks yet</p>
            ) : (
              <div className="space-y-3">
                {completedTasks.map((task) => (
                  <div key={task.id} className="p-3 border border-border rounded flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{task.title}</p>
                      {task.description && (
                        <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
                      )}
                    </div>
                    <Badge className="ml-2">
                      <Coins className="w-3 h-3 mr-1" />
                      {task.coinReward}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Achievements Section */}
        {selectedChild && allAchievements && childAchievements && (
          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-lg">🏆 ACHIEVEMENTS</CardTitle>
              <p className="text-xs text-muted-foreground">Unlock badges and milestones</p>
            </CardHeader>
            <CardContent>
              <AchievementsPanel
                allAchievements={allAchievements}
                unlockedAchievements={childAchievements}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
