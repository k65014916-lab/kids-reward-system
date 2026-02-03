import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Trophy, Coins, Gamepad2, History, LogOut, Camera, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { RANKS, getRankByRating, getProgressToNextRank } from "@shared/ranks";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useState, useRef } from "react";
import { Leaderboard } from "@/components/Leaderboard";
import { ChatBox } from "@/components/ChatBox";
import { DailyChallengeCard } from "@/components/DailyChallengeCard";

export default function ChildProfile() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const utils = trpc.useUtils();
  
  const { data: child, isLoading } = trpc.child.getProfile.useQuery();
  const uploadAvatarMutation = trpc.upload.childAvatar.useMutation({
    onSuccess: () => {
      toast.success("Avatar updated!");
      utils.child.getProfile.invalidate();
      setAvatarPreview(null);
    },
    onError: () => {
      toast.error("Failed to upload avatar");
    },
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Logged out successfully");
      navigate("/");
    },
    onError: () => {
      toast.error("Failed to logout");
    },
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      const base64Data = base64.split(',')[1];
      
      setAvatarPreview(base64);
      
      await uploadAvatarMutation.mutateAsync({
        filename: file.name,
        base64: base64Data,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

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

  const currentRank = getRankByRating(child.rating);
  const nextRank = RANKS[currentRank.rank + 1];
  const progressPercent = getProgressToNextRank(child.rating);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header Card with Avatar */}
        <Card className="pixel-border bg-gradient-to-r from-purple-900 to-blue-900">
          <CardHeader>
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gray-700 border-4 border-yellow-400 flex items-center justify-center overflow-hidden">
                    {child.avatarUrl || avatarPreview ? (
                      <img 
                        src={avatarPreview || child.avatarUrl || ""} 
                        alt={child.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-12 h-12 text-gray-400" />
                    )}
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadAvatarMutation.isPending}
                    className="absolute bottom-0 right-0 bg-blue-500 hover:bg-blue-600 p-2 rounded-full border-2 border-yellow-400 transition-colors"
                  >
                    <Camera className="w-4 h-4 text-white" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>

                <div>
                  <CardTitle className="text-3xl text-primary mb-2">{child.name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <span className="text-xl text-yellow-400">{currentRank.name}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-2 justify-end mb-4">
                  <Coins className="w-6 h-6 text-orange-400" />
                  <span className="text-4xl text-orange-400 font-bold">{child.coinBalance}</span>
                </div>
                <p className="text-sm text-gray-300">Total Coins</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Progress Section */}
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Rank Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-semibold">{currentRank.name}</span>
                <span className="text-sm font-semibold">{nextRank?.name || "Max Rank"}</span>
              </div>
              <div className="w-full bg-gray-800 border-2 border-gray-600 h-8 relative overflow-hidden rounded">
                <div
                  className="bg-gradient-to-r from-green-500 to-yellow-400 h-full transition-all"
                  style={{ width: `${Math.min(progressPercent, 100)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-black">
                  {Math.round(progressPercent)}%
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-900 p-3 rounded border border-gray-700">
                <p className="text-xs text-gray-400">Current Rating</p>
                <p className="text-2xl font-bold text-primary">{child.rating}</p>
              </div>
              <div className="bg-gray-900 p-3 rounded border border-gray-700">
                <p className="text-xs text-gray-400">Next Milestone</p>
                <p className="text-2xl font-bold text-yellow-400">{nextRank?.minRating || "—"}</p>
              </div>
            </div>
            {nextRank && (
              <p className="text-sm text-blue-400 font-semibold">
                🎯 {nextRank.minRating - child.rating} points to {nextRank.name}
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
          <TabsList className="grid w-full grid-cols-6 pixel-border">
            <TabsTrigger value="stats">Stats</TabsTrigger>
            <TabsTrigger value="challenges">Challenges</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          {/* Stats Tab */}
          <TabsContent value="stats" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="pixel-border">
                <CardContent className="pt-6 text-center">
                  <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
                  <div className="text-3xl font-bold text-primary mb-2">{child.rank}</div>
                  <div className="text-xs text-muted-foreground">Rank Level</div>
                </CardContent>
              </Card>
              <Card className="pixel-border">
                <CardContent className="pt-6 text-center">
                  <Coins className="w-8 h-8 mx-auto mb-2 text-orange-400" />
                  <div className="text-3xl font-bold text-orange-400 mb-2">{child.coinBalance}</div>
                  <div className="text-xs text-muted-foreground">Total Coins</div>
                </CardContent>
              </Card>
              <Card className="pixel-border">
                <CardContent className="pt-6 text-center">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-400" />
                  <div className="text-3xl font-bold text-green-400 mb-2">{child.rating}</div>
                  <div className="text-xs text-muted-foreground">Rating Points</div>
                </CardContent>
              </Card>
              <Card className="pixel-border">
                <CardContent className="pt-6 text-center">
                  <Badge className="mx-auto mb-2">{currentRank.name}</Badge>
                  <div className="text-xs text-muted-foreground">Current Rank</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Daily Challenges Tab */}
          <TabsContent value="challenges" className="space-y-4">
            <DailyChallengeCard childId={child.id} />
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-4">
            <Leaderboard />
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            <TaskHistory childId={child.id} />
          </TabsContent>

          {/* Tasks Tab */}
          <TabsContent value="tasks" className="space-y-4">
            <TaskStats childId={child.id} />
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-4">
            <div className="h-96">
              <ChatBox childId={child.id} childName={child.name} />
            </div>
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
          No transaction history yet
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

function TaskStats({ childId }: { childId: number }) {
  const { data: tasks } = trpc.task.listByChild.useQuery({ childId });

  if (!tasks) {
    return (
      <Card className="pixel-border">
        <CardContent className="pt-6 text-center text-muted-foreground">
          Loading tasks...
        </CardContent>
      </Card>
    );
  }

  const completed = tasks.filter(t => t.status === 'verified').length;
  const available = tasks.filter(t => t.status === 'available').length;
  const selected = tasks.filter(t => t.status === 'selected').length;
  const total = tasks.length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="pixel-border">
          <CardContent className="pt-6 text-center">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-400" />
            <div className="text-3xl font-bold text-green-400 mb-2">{completed}</div>
            <div className="text-xs text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        <Card className="pixel-border">
          <CardContent className="pt-6 text-center">
            <Clock className="w-8 h-8 mx-auto mb-2 text-blue-400" />
            <div className="text-3xl font-bold text-blue-400 mb-2">{selected}</div>
            <div className="text-xs text-muted-foreground">In Progress</div>
          </CardContent>
        </Card>
        <Card className="pixel-border">
          <CardContent className="pt-6 text-center">
            <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
            <div className="text-3xl font-bold text-yellow-400 mb-2">{available}</div>
            <div className="text-xs text-muted-foreground">Available</div>
          </CardContent>
        </Card>
        <Card className="pixel-border">
          <CardContent className="pt-6 text-center">
            <History className="w-8 h-8 mx-auto mb-2 text-purple-400" />
            <div className="text-3xl font-bold text-purple-400 mb-2">{total}</div>
            <div className="text-xs text-muted-foreground">Total Tasks</div>
          </CardContent>
        </Card>
      </div>

      {total > 0 && (
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="text-lg">Task Completion Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-gray-800 border-2 border-gray-600 h-8 relative overflow-hidden rounded">
              <div
                className="bg-gradient-to-r from-green-500 to-blue-400 h-full transition-all"
                style={{ width: `${(completed / total) * 100}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-black">
                {Math.round((completed / total) * 100)}% Complete
              </div>
            </div>
            <p className="text-sm text-gray-400 mt-3">
              {completed} of {total} tasks completed
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
