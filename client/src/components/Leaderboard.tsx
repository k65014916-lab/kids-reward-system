import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Medal, Award } from "lucide-react";
import { Button } from "@/components/ui/button";

type SortBy = "coins" | "achievements";

export function Leaderboard() {
  const [sortBy, setSortBy] = useState<SortBy>("coins");
  const { data: leaderboardData, isLoading } = trpc.child.leaderboard.useQuery();

  if (isLoading) {
    return (
      <Card className="pixel-border bg-card/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  if (!leaderboardData || leaderboardData.length === 0) {
    return (
      <Card className="pixel-border bg-card/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground">No players yet</div>
        </CardContent>
      </Card>
    );
  }

  // Sort data based on selected sort option
  const sortedData = [...leaderboardData].sort((a, b) => {
    if (sortBy === "coins") {
      if (b.coinBalance !== a.coinBalance) {
        return b.coinBalance - a.coinBalance;
      }
      return b.achievementsCount - a.achievementsCount;
    } else {
      if (b.achievementsCount !== a.achievementsCount) {
        return b.achievementsCount - a.achievementsCount;
      }
      return b.coinBalance - a.coinBalance;
    }
  });

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-orange-400" />;
    return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>;
  };

  return (
    <Card className="pixel-border bg-card/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            Leaderboard
          </CardTitle>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={sortBy === "coins" ? "default" : "outline"}
              onClick={() => setSortBy("coins")}
              className="text-xs"
            >
              💰 Coins
            </Button>
            <Button
              size="sm"
              variant={sortBy === "achievements" ? "default" : "outline"}
              onClick={() => setSortBy("achievements")}
              className="text-xs"
            >
              🏆 Achievements
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2 font-semibold">Rank</th>
                <th className="text-left py-2 px-2 font-semibold">Player</th>
                <th className="text-right py-2 px-2 font-semibold">💰 Coins</th>
                <th className="text-right py-2 px-2 font-semibold">🏆 Achievements</th>
              </tr>
            </thead>
            <tbody>
              {sortedData.map((player, index) => (
                <tr
                  key={player.id}
                  className="border-b border-border/50 hover:bg-accent/20 transition-colors"
                >
                  <td className="py-3 px-2">
                    <div className="flex items-center justify-center">
                      {getRankIcon(index + 1)}
                    </div>
                  </td>
                  <td className="py-3 px-2 font-medium">{player.name}</td>
                  <td className="text-right py-3 px-2">
                    <span className="text-[oklch(0.75_0.20_60)] font-bold">
                      {player.coinBalance}
                    </span>
                  </td>
                  <td className="text-right py-3 px-2">
                    <span className="text-accent font-bold">
                      {player.achievementsCount}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
