import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, Flame, Trophy } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";

interface DailyChallengeCardProps {
  childId: number;
  onRefresh?: () => void;
}

export function DailyChallengeCard({ childId, onRefresh }: DailyChallengeCardProps) {
  const { data: challenges, isLoading, refetch } = trpc.dailyChallenge.list.useQuery({ childId });
  const { data: streak } = trpc.dailyChallenge.getStreak.useQuery({ childId });
  const completeMutation = trpc.dailyChallenge.complete.useMutation({
    onSuccess: () => {
      toast.success("Challenge completed! 🎉");
      refetch();
      onRefresh?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "hard":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "Easy";
      case "medium":
        return "Medium";
      case "hard":
        return "Hard";
      default:
        return difficulty;
    }
  };

  if (isLoading) {
    return (
      <Card className="pixel-border">
        <CardContent className="pt-6 text-center text-muted-foreground">
          Loading challenges...
        </CardContent>
      </Card>
    );
  }

  if (!challenges || challenges.length === 0) {
    return (
      <Card className="pixel-border">
        <CardContent className="pt-6 text-center text-muted-foreground">
          No daily challenges available today
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Streak Display */}
      {streak && streak > 0 && (
        <Card className="border-orange-500/30 bg-gradient-to-r from-orange-900/20 to-red-900/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Flame className="w-6 h-6 text-orange-400 animate-pulse" />
                <div>
                  <p className="text-sm text-gray-400">Current Streak</p>
                  <p className="text-2xl font-bold text-orange-400">{streak} days</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Keep it up!</p>
                <p className="text-lg font-bold text-yellow-400">+{streak * 5} bonus</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Challenges List */}
      {challenges.map((challenge) => (
        <Card key={challenge.id} className="pixel-border hover:border-cyan-500/50 transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <CardTitle className="text-lg text-cyan-300">{challenge.title}</CardTitle>
                {challenge.description && (
                  <p className="text-sm text-gray-400 mt-1">{challenge.description}</p>
                )}
              </div>
              <Badge className={`${getDifficultyColor(challenge.difficulty)} border`}>
                {getDifficultyLabel(challenge.difficulty)}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Rewards Info */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900/50 p-3 rounded border border-slate-700">
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  Base Reward
                </p>
                <p className="text-lg font-bold text-yellow-400">{challenge.coinReward} coins</p>
              </div>
              <div className="bg-slate-900/50 p-3 rounded border border-slate-700">
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  Streak Bonus
                </p>
                <p className="text-lg font-bold text-orange-400">+{challenge.streakBonus}/day</p>
              </div>
            </div>

            {/* Streak Info */}
            <div className="bg-slate-900/50 p-3 rounded border border-slate-700">
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <Trophy className="w-3 h-3" />
                Max Streak Bonus
              </p>
              <p className="text-sm text-cyan-300">
                Complete {challenge.maxStreak} days in a row for max bonus
              </p>
            </div>

            {/* Complete Button */}
            <Button
              onClick={() =>
                completeMutation.mutate({
                  childId,
                  challengeId: challenge.id,
                })
              }
              disabled={completeMutation.isPending}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold"
            >
              {completeMutation.isPending ? "Completing..." : "Complete Challenge"}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
