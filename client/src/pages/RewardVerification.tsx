import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Gift, Coins } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export function RewardVerification() {
  const utils = trpc.useUtils();
  const { data: pendingClaims, isLoading } = trpc.reward.listPendingClaims.useQuery();
  const { data: rewards } = trpc.reward.list.useQuery();
  const { data: children } = trpc.child.list.useQuery();

  const approveMutation = trpc.reward.approveClaim.useMutation({
    onSuccess: () => {
      toast.success("Reward claim approved!");
      utils.reward.listPendingClaims.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const rejectMutation = trpc.reward.rejectClaim.useMutation({
    onSuccess: () => {
      toast.success("Reward claim rejected!");
      utils.reward.listPendingClaims.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const getRewardTitle = (rewardId: number) => {
    return rewards?.find(r => r.id === rewardId)?.title || "Unknown Reward";
  };

  const getChildName = (childId: number) => {
    return children?.find(c => c.id === childId)?.name || "Unknown Child";
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading pending claims...</p>
      </div>
    );
  }

  if (!pendingClaims || pendingClaims.length === 0) {
    return (
      <Card className="pixel-border text-center py-12">
        <CardContent>
          <Gift className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No pending reward claims</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">⚠️ PENDING REWARD CLAIMS</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pendingClaims.map((claim) => (
          <Card key={claim.id} className="pixel-border border-warning/50 bg-warning/5">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm">{getRewardTitle(claim.rewardId)}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">
                    From: <span className="text-primary font-semibold">{getChildName(claim.childId)}</span>
                  </p>
                </div>
                <Badge variant="outline" className="bg-warning/20">Pending</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between bg-background/50 p-2 rounded border border-border">
                <span className="text-xs font-semibold">Cost:</span>
                <div className="flex items-center gap-1">
                  <Coins className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm font-bold">{claim.coinsCost}</span>
                </div>
              </div>

              {claim.claimedAt && (
                <p className="text-xs text-muted-foreground">
                  Claimed: {new Date(claim.claimedAt).toLocaleString()}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={() => approveMutation.mutate({ claimId: claim.id })}
                  disabled={approveMutation.isPending || rejectMutation.isPending}
                >
                  <Check className="w-3 h-3 mr-1" />
                  APPROVE
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="flex-1"
                  onClick={() => rejectMutation.mutate({ claimId: claim.id })}
                  disabled={approveMutation.isPending || rejectMutation.isPending}
                >
                  <X className="w-3 h-3 mr-1" />
                  REJECT
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
