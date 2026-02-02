import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Trophy, Coins, Gamepad2, History, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { RANKS } from "@shared/ranks";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function ChildProfile() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: child, isLoading } = trpc.child.getProfile.useQuery();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Logged out successfully");
      navigate("/");
    },
    onError: () => {
      toast.error("Failed to logout");
    },
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </Layout>
    );
  }

  if (!child) {
    return (
      <Layout>
        <Card className="pixel-border text-center py-12">
          <CardContent>
            <User className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-destructive">Profile not found</p>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  const rankIndex = child.rank - 1;
  const currentRank = RANKS[rankIndex];
  const nextRank = RANKS[rankIndex + 1];
  const progressPercent = nextRank 
    ? ((child.rating - currentRank.minRating) / (nextRank.minRating - currentRank.minRating)) * 100
    : 100;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header Card */}
        <Card className="pixel-border bg-gradient-to-r from-purple-900 to-blue-900">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-3xl text-primary mb-2">{child.name}</CardTitle>
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  <span className="text-xl text-yellow-400">{currentRank.name}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 justify-end mb-2">
                  <Coins className="w-6 h-6 text-orange-400" />
                  <span className="text-3xl text-orange-400">{child.coinBalance}</span>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Progress Section */}
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Rating Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm">Current: {child.rating} pts</span>
                <span className="text-sm">Next: {nextRank?.minRating || "Max"} pts</span>
              </div>
              <div className="w-full bg-gray-800 border-2 border-gray-600 h-6 relative overflow-hidden">
                <div
                  className="bg-gradient-to-r from-green-500 to-yellow-400 h-full transition-all"
                  style={{ width: `${Math.min(progressPercent, 100)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-black">
                  {Math.round(progressPercent)}%
                </div>
              </div>
            </div>
            {nextRank && (
              <p className="text-sm text-muted-foreground">
                {nextRank.minRating - child.rating} points to {nextRank.name}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Logout Button */}
        <div className="flex justify-end">
          <Button
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            variant="destructive"
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            LOGOUT
          </Button>
        </div>

        {/* Tabs Section */}
        <Tabs defaultValue="stats" className="w-full">
          <TabsList className="grid w-full grid-cols-3 pixel-border">
            <TabsTrigger value="stats">Stats</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="game">Game</TabsTrigger>
          </TabsList>

          {/* Stats Tab */}
          <TabsContent value="stats" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="pixel-border">
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{child.rating}</div>
                  <div className="text-xs text-muted-foreground">Rating</div>
                </CardContent>
              </Card>
              <Card className="pixel-border">
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-yellow-400 mb-2">{child.rank}</div>
                  <div className="text-xs text-muted-foreground">Rank Level</div>
                </CardContent>
              </Card>
              <Card className="pixel-border">
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-orange-400 mb-2">{child.coinBalance}</div>
                  <div className="text-xs text-muted-foreground">Coins</div>
                </CardContent>
              </Card>
              <Card className="pixel-border">
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-green-400 mb-2">0</div>
                  <div className="text-xs text-muted-foreground">Achievements</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            <TaskHistory childId={child.id} />
          </TabsContent>

          {/* Game Tab */}
          <TabsContent value="game" className="space-y-4">
            <GameStats />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function TaskHistory({ childId }: { childId: number }) {
  const { data: transactions } = trpc.transaction.getByChild.useQuery({ childId });

  if (!transactions || transactions.length === 0) {
    return (
      <Card className="pixel-border">
        <CardContent className="pt-6 text-center text-muted-foreground">
          No task history yet
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((tx) => (
        <Card key={tx.id} className="pixel-border">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{tx.description}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(tx.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className={`text-lg font-bold ${tx.amount > 0 ? "text-green-400" : "text-red-400"}`}>
                {tx.amount > 0 ? "+" : ""}{tx.amount}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function GameStats() {
  return (
    <Card className="pixel-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5" />
          Galaxy Shooter
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-2">High Score</p>
            <p className="text-2xl font-bold text-yellow-400">0</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-2">Total Coins Earned</p>
            <p className="text-2xl font-bold text-orange-400">0</p>
          </div>
        </div>
        <button className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-green-600 text-black font-bold pixel-border hover:from-green-600 hover:to-green-700 transition-all">
          ▶ PLAY GAME
        </button>
      </CardContent>
    </Card>
  );
}
