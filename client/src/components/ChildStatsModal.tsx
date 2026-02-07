import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Coins, TrendingUp, Zap, Target, Trophy, Clock } from "lucide-react";
import { getRankName, getProgressToNextRank, getPointsToNextRank, getRankByRating, RANKS } from "@shared/ranks";

interface Child {
  id: number;
  name: string;
  coinBalance: number;
  rating: number;
  rank: number;
}

interface ChildStatsModalProps {
  child: Child | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ChildStatsModal({ child, isOpen, onClose }: ChildStatsModalProps) {
  if (!child) return null;

  // Calculate progress to next rank (0-100)
  const ratingProgress = getProgressToNextRank(child.rating || 0);
  const pointsToNextRank = getPointsToNextRank(child.rating || 0);
  const currentRank = getRankByRating(child.rating || 0);
  const nextRankIndex = currentRank.rank + 1;
  const nextRank = RANKS[nextRankIndex];
  const nextRankName = nextRank ? nextRank.name : "Max Rank";
  
  // Calculate achievement level based on coins
  const achievementLevel = Math.floor((child.coinBalance || 0) / 50);
  
  // Rank color mapping
  const getRankColor = (rank: number) => {
    if (rank <= 8) return "text-blue-400";
    if (rank <= 16) return "text-green-400";
    if (rank <= 24) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-b from-slate-900 to-slate-950 border-4 border-cyan-400 shadow-2xl">
        {/* Header with child name */}
        <DialogHeader className="border-b-2 border-cyan-400 pb-4">
          <div>
            <DialogTitle className="text-2xl font-bold text-cyan-300 pixel-text">
              {child.name}
            </DialogTitle>
            <p className="text-xs text-cyan-200 mt-1">DETAILED STATISTICS</p>
          </div>
        </DialogHeader>

        {/* Main stats grid */}
        <div className="space-y-4">
          {/* Primary Stats Row */}
          <div className="grid grid-cols-1 gap-3">
            {/* Coins */}
            <Card className="pixel-border bg-slate-800/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs flex items-center gap-1 text-yellow-400">
                  <Coins className="w-3 h-3" />
                  COINS
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-yellow-300">{child.coinBalance || 0}</p>
                <p className="text-xs text-yellow-200/60 mt-1">Available balance</p>
              </CardContent>
            </Card>

            {/* Rating */}
            <Card className="pixel-border bg-slate-800/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs flex items-center gap-1 text-green-400">
                  <TrendingUp className="w-3 h-3" />
                  RATING
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-300">{child.rating || 0}</p>
                <p className="text-xs text-green-200/60 mt-1">Total points</p>
              </CardContent>
            </Card>

            {/* Rank Level */}
            <Card className="pixel-border bg-slate-800/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs flex items-center gap-1 text-blue-400">
                  <Zap className="w-3 h-3" />
                  RANK
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-blue-300">{getRankName(child.rating || 0)}</p>
                <p className="text-xs text-blue-200/60 mt-1">Current rank</p>
              </CardContent>
            </Card>
          </div>

          {/* Progress to Next Rank */}
          <Card className="pixel-border bg-slate-800/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-purple-400 flex items-center gap-2">
                <Target className="w-3 h-3" />
                PROGRESS TO NEXT RANK
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-purple-300 font-semibold">{getRankName(child.rating || 0)}</span>
                <span className="text-purple-200">→</span>
                <span className="text-purple-300 font-semibold">{nextRankName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-purple-200">{Math.round(ratingProgress)}%</span>
                <span className="text-xs text-purple-200">{pointsToNextRank} pts to next rank</span>
              </div>
              <Progress value={ratingProgress} className="h-3 bg-slate-700" />
              <p className="text-xs text-purple-200/60 mt-2">Earn more points to advance to the next rank</p>
            </CardContent>
          </Card>

          {/* Achievement Level */}
          <Card className="pixel-border bg-slate-800/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-orange-400 flex items-center gap-2">
                <Trophy className="w-3 h-3" />
                ACHIEVEMENT LEVEL
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-8 h-8 border-2 flex items-center justify-center text-xs font-bold ${
                      i < achievementLevel
                        ? "bg-orange-400/30 border-orange-400 text-orange-300"
                        : "bg-slate-700 border-slate-600 text-slate-500"
                    }`}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
              <p className="text-xs text-orange-200/60">Level {achievementLevel} • {(child.coinBalance || 0) % 50} / 50 coins to next level</p>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="pixel-border bg-slate-800/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs text-cyan-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  STREAK
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-cyan-300">0 days</p>
                <p className="text-xs text-cyan-200/60 mt-1">Current streak</p>
              </CardContent>
            </Card>

            <Card className="pixel-border bg-slate-800/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs text-pink-400 flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  MULTIPLIER
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-pink-300">1.0x</p>
                <p className="text-xs text-pink-200/60 mt-1">Earning rate</p>
              </CardContent>
            </Card>
          </div>

          {/* Stats Summary */}
          <Card className="pixel-border bg-gradient-to-r from-cyan-900/30 to-purple-900/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-cyan-300">SUMMARY</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-xs text-slate-300">
              <p>✓ Rank: <span className="text-cyan-300 font-bold">{getRankName(child.rating || 0)}</span></p>
              <p>✓ Total Rating: <span className="text-green-300 font-bold">{child.rating || 0} points</span></p>
              <p>✓ Available Coins: <span className="text-yellow-300 font-bold">{child.coinBalance || 0}</span></p>
              <p>✓ Achievement Level: <span className="text-orange-300 font-bold">{achievementLevel}</span></p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
