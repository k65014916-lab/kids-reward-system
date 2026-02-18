import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Gift, Coins, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function RewardVerification() {
  const [verificationType, setVerificationType] = useState<"rewards" | "tasks" | "verified">("rewards");
  const utils = trpc.useUtils();
  // Use parent-specific endpoints that filter by current parent
  const { data: pendingClaims, isLoading: claimsLoading, error: claimsError } = trpc.reward.listPendingClaims.useQuery();
  const { data: pendingProofs, isLoading: proofsLoading, error: proofsError } = trpc.task.getPendingProofs.useQuery();
  const { data: verifiedTasks, isLoading: verifiedLoading } = trpc.task.getVerified.useQuery();
  const { data: rewards } = trpc.reward.list.useQuery();
  const { data: children } = trpc.child.list.useQuery();
  const { data: tasks } = trpc.task.list.useQuery();

  const approveMutation = trpc.reward.approveClaim.useMutation({
    onSuccess: () => {
      toast.success("✅ Reward claim approved!");
      utils.reward.listPendingClaims.invalidate();
    },
    onError: (error) => {
      console.error('Approve error:', error);
      toast.error(`❌ Error: ${error.message}`);
    },
  });

  const rejectMutation = trpc.reward.rejectClaim.useMutation({
    onSuccess: () => {
      toast.success("✅ Reward claim rejected!");
      utils.reward.listPendingClaims.invalidate();
    },
    onError: (error) => {
      console.error('Reject error:', error);
      toast.error(`❌ Error: ${error.message}`);
    },
  });

  const verifyTaskMutation = trpc.task.verify.useMutation({
    onSuccess: () => {
      toast.success("✅ Task verified!");
      utils.task.getPendingProofs.invalidate();
    },
    onError: (error) => {
      console.error('Verify error:', error);
      toast.error(`❌ Error: ${error.message}`);
    },
  });

  const getRewardTitle = (rewardId: number) => {
    return rewards?.find(r => r.id === rewardId)?.title || "Unknown Reward";
  };

  const getChildName = (childId: number) => {
    return children?.find(c => c.id === childId)?.name || "Unknown Child";
  };

  const getTaskTitle = (taskId: number) => {
    return tasks?.find(t => t.id === taskId)?.title || "Unknown Task";
  };

  const isLoading = claimsLoading || proofsLoading || verifiedLoading;

  // Show errors if endpoints fail
  if (claimsError || proofsError) {
    return (
      <Card className="pixel-border border-destructive/50 bg-destructive/5">
        <CardContent className="pt-6">
          <p className="text-destructive text-sm">
            ❌ Error loading pending items:
            {claimsError && <div>{claimsError.message}</div>}
            {proofsError && <div>{proofsError.message}</div>}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">⏳ Loading pending items...</p>
      </div>
    );
  }

  const totalPending = (pendingClaims?.length || 0) + (pendingProofs?.length || 0);
  const totalVerified = verifiedTasks?.length || 0;
  const hasAnything = totalPending > 0 || totalVerified > 0;

  if (!hasAnything) {
    return (
      <Card className="pixel-border text-center py-12">
        <CardContent>
          <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-500" />
          <p className="text-muted-foreground">No pending items to verify</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {totalPending > 0 && (
        <h2 className="text-xl text-primary">⚠️ PENDING VERIFICATION ({totalPending})</h2>
      )}
      {totalPending === 0 && totalVerified > 0 && (
        <h2 className="text-xl text-primary">✅ VERIFICATION ARCHIVE ({totalVerified})</h2>
      )}
      
      {/* Dropdown Selector for Mobile Optimization */}
      <Select value={verificationType} onValueChange={(value: any) => setVerificationType(value)}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="rewards">
            Reward Claims ({pendingClaims?.length || 0})
          </SelectItem>
          <SelectItem value="tasks">
            Task Submissions ({pendingProofs?.length || 0})
          </SelectItem>
          <SelectItem value="verified">
            Verified Tasks ({verifiedTasks?.length || 0})
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Reward Claims Section */}
      {/* Verified Tasks Section */}
      {verificationType === "verified" && (
        <div className="space-y-4">
          {!verifiedTasks || verifiedTasks.length === 0 ? (
            <Card className="pixel-border text-center py-8">
              <CardContent>
                <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-green-500" />
                <p className="text-sm text-muted-foreground">No verified tasks yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {verifiedTasks?.map((task: any) => (
                <Card key={task.id} className="pixel-border border-green-500/50 bg-green-500/5">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-sm">{task.title}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-1">
                          For: <span className="text-primary font-semibold">{getChildName(task.childId)}</span>
                        </p>
                      </div>
                      <Badge className="bg-green-600">Verified</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {task.description && (
                      <p className="text-xs text-muted-foreground">{task.description}</p>
                    )}
                    <p className="text-xs font-semibold">
                      Reward: <span className="text-orange-400">💰 {task.coinReward}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Verified: {new Date(task.updatedAt).toLocaleString()}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {verificationType === "rewards" && (
        <div className="space-y-4">
          {!pendingClaims || pendingClaims.length === 0 ? (
            <Card className="pixel-border text-center py-8">
              <CardContent>
                <Gift className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No pending reward claims</p>
              </CardContent>
            </Card>
          ) : (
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

                    <div className="flex gap-2 mt-4">
                      <Button
                        size="sm"
                        variant="default"
                        className="flex-1 text-xs sm:text-sm px-2 sm:px-4"
                        onClick={() => approveMutation.mutate({ claimId: claim.id })}
                        disabled={approveMutation.isPending || rejectMutation.isPending}
                      >
                        <Check className="w-3 h-3 mr-1" />
                        APPROVE
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1 text-xs sm:text-sm px-2 sm:px-4"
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
          )}
        </div>
      )}

      {/* Task Submissions Section */}
      {verificationType === "tasks" && (
        <div className="space-y-4">
          {!pendingProofs || pendingProofs.length === 0 ? (
            <Card className="pixel-border text-center py-8">
              <CardContent>
                <AlertCircle className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No pending task submissions</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingProofs?.filter((proof: any) => tasks?.find(t => t.id === proof.taskId)).map((proof: any) => (
                <Card key={proof.id} className="pixel-border border-blue-500/50 bg-blue-500/5">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-sm">{getTaskTitle(proof.taskId)}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-1">
                          From: <span className="text-primary font-semibold">{getChildName(proof.childId)}</span>
                        </p>
                      </div>
                      <Badge variant="outline" className="bg-blue-500/20">Submitted</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {proof.comment && (
                      <div className="bg-background/50 p-2 rounded border border-border">
                        <p className="text-xs font-semibold mb-1">Child's Comment:</p>
                        <p className="text-xs text-muted-foreground">{proof.comment}</p>
                      </div>
                    )}

                    {proof.photoUrl && (
                      <div>
                        <p className="text-xs font-semibold mb-1">Proof Photo:</p>
                        <img src={proof.photoUrl} alt="Task proof" className="w-full h-32 object-cover rounded border border-border" />
                      </div>
                    )}

                    {proof.submittedAt && (
                      <p className="text-xs text-muted-foreground">
                        Submitted: {new Date(proof.submittedAt).toLocaleString()}
                      </p>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-green-600 hover:bg-green-700 text-xs sm:text-sm px-2 sm:px-4"
                        onClick={() => verifyTaskMutation.mutate({ taskId: proof.taskId, approved: true })}
                        disabled={verifyTaskMutation.isPending}
                      >
                        <Check className="w-3 h-3 mr-1" />
                        APPROVE
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1 text-xs sm:text-sm px-2 sm:px-4"
                        onClick={() => verifyTaskMutation.mutate({ taskId: proof.taskId, approved: false })}
                        disabled={verifyTaskMutation.isPending}
                      >
                        <X className="w-3 h-3 mr-1" />
                        REJECT
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
