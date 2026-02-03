import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Coins, Gift, Check } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { PurchaseEffect } from "@/components/PurchaseEffect";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function RewardStore() {
  const utils = trpc.useUtils();
  const { data: rewards, isLoading } = trpc.reward.list.useQuery();
  const { data: childrenList } = trpc.child.list.useQuery();
  const firstChild = childrenList?.[0];
  
  const [selectedReward, setSelectedReward] = useState<any>(null);
  const [purchasedReward, setPurchasedReward] = useState<any>(null);
  
  const claimMutation = trpc.reward.purchase.useMutation({
    onSuccess: () => {
      setPurchasedReward(selectedReward);
      toast.success("Reward claimed successfully! Parent will be notified.");
      utils.child.list.invalidate();
      utils.transaction.listByChild.invalidate();
      setSelectedReward(null);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleClaim = () => {
    if (!selectedReward) return;
    claimMutation.mutate({
      rewardId: selectedReward.id,
    });
  };

  const availableRewards = rewards?.filter(r => r.isAvailable) || [];

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">LOADING REWARDS...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {purchasedReward && <PurchaseEffect reward={purchasedReward} onComplete={() => setPurchasedReward(null)} />}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl text-accent">
            <Gift className="inline w-8 h-8 mr-2" />
            LOOT VAULT
          </h1>
          <p className="text-muted-foreground">
            Choose your rewards and claim them with your coins!
          </p>
        </div>

        {availableRewards.length === 0 ? (
          <Card className="pixel-border text-center py-12">
            <CardContent>
              <Gift className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No rewards available yet.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Ask your parents to add some rewards!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableRewards.map((reward) => {
              const canAfford = firstChild && firstChild.coinBalance >= reward.coinPrice;
              
              return (
                <Card
                  key={reward.id}
                  className={`pixel-border card-hover ${
                    canAfford ? "bg-card/50" : "bg-card/30 opacity-75"
                  }`}
                >
                  <CardHeader>
                    <CardTitle className="text-primary text-sm">
                      {reward.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {reward.imageUrl && (
                      <div className="aspect-video bg-muted rounded overflow-hidden">
                        <img
                          src={reward.imageUrl}
                          alt={reward.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    {reward.description && (
                      <p className="text-xs text-muted-foreground line-clamp-3">
                        {reward.description}
                      </p>
                    )}
                    {reward.customSoundUrl && (
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">🔊 SOUND:</p>
                        <audio
                          controls
                          className="w-full h-8"
                          src={reward.customSoundUrl}
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t-2 border-border">
                      <span className="text-xs text-muted-foreground">PRICE:</span>
                      <div className="flex items-center gap-1 coin-display">
                        <Coins className="w-4 h-4" />
                        {reward.coinPrice}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      variant={canAfford ? "default" : "outline"}
                      className="w-full"
                      disabled={!canAfford || !firstChild}
                      onClick={() => setSelectedReward(reward)}
                    >
                      {canAfford ? "Claim Reward" : "Not Enough Coins"}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={!!selectedReward} onOpenChange={() => setSelectedReward(null)}>
        <DialogContent className="pixel-border bg-card max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-primary">Confirm Claim</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Are you sure you want to claim this reward?
            </DialogDescription>
          </DialogHeader>
          {selectedReward && (
            <div className="space-y-4 py-4">
              <div className="text-center">
                <h3 className="text-lg font-bold text-foreground">{selectedReward.title}</h3>
                <p className="text-sm text-muted-foreground mt-2">{selectedReward.description}</p>
              </div>
              {selectedReward.imageUrl && (
                <div className="aspect-video bg-muted rounded overflow-hidden">
                  <img
                    src={selectedReward.imageUrl}
                    alt={selectedReward.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              {selectedReward.customSoundUrl && (
                <div className="space-y-2 p-4 pixel-border bg-background">
                  <p className="text-xs text-muted-foreground">🔊 SOUND:</p>
                  <audio
                    controls
                    className="w-full"
                    src={selectedReward.customSoundUrl}
                  />
                </div>
              )}
              <div className="flex items-center justify-between p-4 pixel-border bg-background">
                <span className="text-sm">Cost:</span>
                <div className="flex items-center gap-1 coin-display">
                  <Coins className="w-4 h-4" />
                  {selectedReward.coinPrice}
                </div>
              </div>
              <div className="flex items-center justify-between p-4 pixel-border bg-background">
                <span className="text-sm">Your Balance:</span>
                <div className="flex items-center gap-1 coin-display">
                  <Coins className="w-4 h-4" />
                  {firstChild?.coinBalance || 0}
                </div>
              </div>
              <div className="flex items-center justify-between p-4 pixel-border-primary bg-primary/10">
                <span className="text-sm text-primary">After Claim:</span>
                <div className="flex items-center gap-1 coin-display">
                  <Coins className="w-4 h-4" />
                  {(firstChild?.coinBalance || 0) - selectedReward.coinPrice}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReward(null)}>
              Cancel
            </Button>
            <Button
              variant="default"
              onClick={handleClaim}
              disabled={claimMutation.isPending}
            >
              <Check className="w-4 h-4 mr-2" />
              {claimMutation.isPending ? "Claiming..." : "Confirm Claim"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
