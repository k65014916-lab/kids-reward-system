import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, History, TrendingUp, TrendingDown, AlertCircle, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

export default function TransactionHistory() {
  const { data: childrenList } = trpc.child.list.useQuery();
  const firstChild = childrenList?.[0];
  const [expandedActivityId, setExpandedActivityId] = useState<number | null>(null);
  
  const { data: transactions, isLoading: transLoading } = trpc.transaction.listByChild.useQuery(
    { childId: firstChild?.id || 0 },
    { enabled: !!firstChild }
  );

  const { data: activityLogs, isLoading: activityLoading } = trpc.activityLog.listByChild.useQuery(
    { childId: firstChild?.id || 0 },
    { enabled: !!firstChild }
  );

  const isLoading = transLoading || activityLoading;

  const getTransactionIcon = (type: string) => {
    const icons: Record<string, any> = {
      task_completion: TrendingUp,
      manual_credit: TrendingUp,
      manual_debit: TrendingDown,
      reward_claim: TrendingDown,
      penalty: AlertCircle,
    };
    return icons[type] || Coins;
  };

  const getActivityIcon = (actionType: string) => {
    const icons: Record<string, any> = {
      coins_added: TrendingUp,
      coins_deducted: TrendingDown,
      task_completed: TrendingUp,
      task_verified: Coins,
      reward_claimed: TrendingDown,
      penalty: AlertCircle,
    };
    return icons[actionType] || Coins;
  };

  const getTransactionColor = (amount: number) => {
    return amount > 0 ? "text-primary" : "text-destructive";
  };

  const getActivityColor = (actionType: string) => {
    if (actionType.includes('deducted') || actionType.includes('claimed')) {
      return "text-destructive";
    }
    return "text-primary";
  };

  const getTypeBadge = (type: string) => {
    const labels: Record<string, string> = {
      task_completion: "Task",
      manual_credit: "Credit",
      manual_debit: "Debit",
      reward_claim: "Reward",
      penalty: "Penalty",
    };
    const variant = type === "penalty" || type === "manual_debit" || type === "reward_claim" 
      ? "destructive" 
      : "default";
    return <Badge variant={variant as any} className="text-xs">{labels[type] || type}</Badge>;
  };

  const getActivityBadge = (actionType: string) => {
    const labels: Record<string, string> = {
      coins_added: "Coins Added",
      coins_deducted: "Coins Deducted",
      task_completed: "Task Completed",
      task_verified: "Task Verified",
      reward_claimed: "Reward Claimed",
      task_expired: "Task Expired",
    };
    const variant = actionType.includes('deducted') || actionType.includes('claimed') 
      ? "destructive" 
      : "default";
    return <Badge variant={variant as any} className="text-xs">{labels[actionType] || actionType}</Badge>;
  };

  // Parse activity log details
  const parseActivityDetails = (details: string | null) => {
    if (!details) return null;
    try {
      return JSON.parse(details);
    } catch {
      return null;
    }
  };

  // Combine and sort all entries
  const allEntries = [
    ...(transactions || []).map((t) => ({
      type: 'transaction',
      id: `trans-${t.id}`,
      date: t.createdAt,
      data: t,
    })),
    ...(activityLogs || []).map((a) => ({
      type: 'activity',
      id: `act-${a.id}`,
      date: a.createdAt,
      data: a,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">LOADING HISTORY...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl text-secondary">
            <History className="inline w-8 h-8 mr-2" />
            FLIGHT LOG
          </h1>
          <p className="text-muted-foreground">
            Track all your earnings and spending
          </p>
        </div>

        {/* Current Balance Card */}
        {firstChild && (
          <Card className="pixel-border-primary bg-primary/10">
            <CardHeader>
              <CardTitle className="text-primary flex items-center gap-2">
                <Coins className="w-5 h-5" />
                Current Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="coin-display text-4xl">{firstChild.coinBalance} COINS</div>
            </CardContent>
          </Card>
        )}

        {/* Combined History List */}
        {allEntries.length === 0 ? (
          <Card className="pixel-border text-center py-12">
            <CardContent>
              <History className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No transactions yet.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Start completing tasks to see your history!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {allEntries.map((entry) => {
              if (entry.type === 'transaction') {
                const transaction = entry.data as any;
                const Icon = getTransactionIcon(transaction.type);
                const isPositive = transaction.amount > 0;
                
                return (
                  <Card key={entry.id} className="pixel-border bg-card/50">
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 flex-1">
                          <div className={`p-2 rounded ${isPositive ? 'bg-primary/20' : 'bg-destructive/20'}`}>
                            <Icon className={`w-5 h-5 ${getTransactionColor(transaction.amount)}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              {getTypeBadge(transaction.type)}
                            </div>
                            <p className="text-sm text-foreground font-medium">
                              {transaction.description}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {format(new Date(transaction.createdAt), "PPp")}
                            </p>
                          </div>
                        </div>
                        <div className={`text-right ${getTransactionColor(transaction.amount)}`}>
                          <div className="flex items-center gap-1 coin-display">
                            {isPositive ? "+" : ""}
                            {transaction.amount}
                            <Coins className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              } else {
                const activity = entry.data as any;
                const Icon = getActivityIcon(activity.actionType);
                const details = parseActivityDetails(activity.details);
                const isDeduction = activity.actionType === 'coins_deducted';
                const amount = details?.amount || 0;
                
                return (
                  <Card 
                    key={entry.id} 
                    className={`pixel-border bg-card/50 cursor-pointer transition-colors ${
                      expandedActivityId === activity.id ? 'bg-card' : ''
                    }`}
                    onClick={() => setExpandedActivityId(expandedActivityId === activity.id ? null : activity.id)}
                  >
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 flex-1">
                          <div className={`p-2 rounded ${isDeduction ? 'bg-destructive/20' : 'bg-primary/20'}`}>
                            <Icon className={`w-5 h-5 ${getActivityColor(activity.actionType)}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              {getActivityBadge(activity.actionType)}
                            </div>
                            <p className="text-sm text-foreground font-medium">
                              {activity.action}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {format(new Date(activity.createdAt), "PPp")}
                            </p>
                            
                            {/* Expandable Comment Section */}
                            {activity.comment && expandedActivityId === activity.id && (
                              <div className="mt-3 pt-3 border-t border-border">
                                <div className="flex items-start gap-2">
                                  <MessageCircle className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-muted-foreground mb-1">Parent's Comment:</p>
                                    <p className="text-sm text-foreground bg-background/50 p-2 rounded">
                                      {activity.comment}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className={`text-right ${getActivityColor(activity.actionType)}`}>
                          <div className="flex items-center gap-1 coin-display">
                            {isDeduction ? "-" : "+"}
                            {amount}
                            <Coins className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              }
            }).filter(Boolean)}
          </div>
        )}
      </div>
    </Layout>
  );
}
