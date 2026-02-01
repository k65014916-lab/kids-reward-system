import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, Gift, ListTodo, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: childrenList } = trpc.child.list.useQuery();
  const { data: rewards } = trpc.reward.list.useQuery();
  const { data: tasks } = trpc.task.list.useQuery();
  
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

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="text-center space-y-4 pixel-float">
          <h1 className="text-4xl text-primary">
            ⬇️ WELCOME TO HANGAR DROP, {firstChild?.name?.toUpperCase() || "PILOT"}!
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Complete tasks to earn coins and unlock awesome rewards. 
            Be responsible, honest, and careful to maximize your earnings!
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="pixel-border-primary bg-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <ListTodo className="w-5 h-5" />
                Start Earning
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Browse available tasks and start completing them to earn coins!
              </p>
              <Button asChild variant="default" className="w-full">
                <Link href="/tasks">View Tasks</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="pixel-border bg-accent/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-accent">
                <Gift className="w-5 h-5" />
                Claim Rewards
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Check out the reward store and see what you can claim with your coins!
              </p>
              <Button asChild variant="outline" className="w-full bg-transparent">
                <Link href="/rewards">Browse Rewards</Link>
              </Button>
            </CardContent>
          </Card>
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
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
