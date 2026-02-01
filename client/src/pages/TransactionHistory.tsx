import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, History, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function TransactionHistory() {
  const { data: childrenList } = trpc.child.list.useQuery();
  const firstChild = childrenList?.[0];
  
  const { data: transactions, isLoading } = trpc.transaction.listByChild.useQuery(
    { childId: firstChild?.id || 0 },
    { enabled: !!firstChild }
  );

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

  const getTransactionColor = (amount: number) => {
    return amount > 0 ? "text-primary" : "text-destructive";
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
            TRANSACTION HISTORY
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

        {/* Transaction List */}
        {!transactions || transactions.length === 0 ? (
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
            {transactions.map((transaction) => {
              const Icon = getTransactionIcon(transaction.type);
              const isPositive = transaction.amount > 0;
              
              return (
                <Card key={transaction.id} className="pixel-border bg-card/50">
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
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
