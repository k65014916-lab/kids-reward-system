import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Coins, Gift, Check, Heart } from "lucide-react";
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
  const [likedRewards, setLikedRewards] = useState<Set<number>>(new Set());
  const [rewardStats, setRewardStats] = useState<Record<number, { views: number; likes: number }>>({});
  const [newRewardIds, setNewRewardIds] = useState<Set<number>>(new Set());
  
  // Load which rewards are new
  const { data: rewardIsNewResults } = trpc.reward.isNew.useQuery(
    rewards ? { rewardId: rewards[0]?.id || 0 } : { rewardId: 0 },
    { enabled: !!rewards && rewards.length > 0 }
  );
  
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

  const trackViewMutation = trpc.reward.trackView.useMutation();
  const toggleLikeMutation = trpc.reward.toggleLike.useMutation({
    onSuccess: () => {
      utils.reward.getStats.invalidate();
    },
  });
  const markAsViewedMutation = trpc.reward.markAsViewed.useMutation({
    onSuccess: () => {
      // Invalidate unviewed count to refresh red dot
      utils.reward.getUnviewedCount.invalidate();
    },
  });
  // Stats query is not used but kept for reference
  // const getStatsMutation = trpc.reward.getStats.useQuery(
  //   selectedReward ? { rewardId: selectedReward.id } : { rewardId: 0 },
  //   { enabled: !!selectedReward }
  // );

  const handleClaim = () => {
    if (!selectedReward) return;
    claimMutation.mutate({
      rewardId: selectedReward.id,
    });
  };

  const handleCardClick = (reward: any) => {
    setSelectedReward(reward);
    // Track view when card is clicked
    if (firstChild) {
      // For child: track view and mark as viewed
      trackViewMutation.mutate({ rewardId: reward.id });
    }
    // Mark as viewed for both child and parent (procedure handles both)
    markAsViewedMutation.mutate({ rewardId: reward.id });
    // Remove from new set
    setNewRewardIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(reward.id);
      return newSet;
    });
  };

  const handleToggleLike = (e: React.MouseEvent, rewardId: number) => {
    e.stopPropagation();
    if (!firstChild) return;
    toggleLikeMutation.mutate({ rewardId });
    setLikedRewards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(rewardId)) {
        newSet.delete(rewardId);
      } else {
        newSet.add(rewardId);
      }
      return newSet;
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

  const isNewReward = (rewardId: number): boolean => {
    return newRewardIds.has(rewardId);
  };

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
                  className={`pixel-border card-hover cursor-pointer transition-all relative ${
                    canAfford ? "bg-card/50 hover:bg-card/60" : "bg-card/30 opacity-75"
                  }`}
                  onClick={() => handleCardClick(reward)}
                >
                  {newRewardIds.has(reward.id) && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-bold z-10">
                      NEW
                    </div>
                  )}
                  {reward.isFree && (
                    <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold z-10">
                      FREE
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-primary text-sm">
                      {reward.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {reward.videoUrl ? (
                      <div className="aspect-video bg-black rounded overflow-hidden relative flex items-center justify-center">
                        <video
                          src={reward.videoUrl}
                          className="w-full h-full object-contain"
                          preload="auto"
                          muted
                          loop
                          playsInline
                          x-webkit-airplay="allow"
                          {...{ 'webkit-playsinline': 'webkit-playsinline', 'x-webkit-airplay': 'allow' } as any}
                          onCanPlay={(e) => {
                            const v = e.currentTarget as HTMLVideoElement;
                            v.currentTime = 0.001;
                          }}
                          onMouseEnter={(e) => (e.currentTarget as HTMLVideoElement).play().catch(() => {})}
                          onMouseLeave={(e) => { const v = e.currentTarget as HTMLVideoElement; v.pause(); v.currentTime = 0.001; }}
                          onClick={(e) => {
                            const v = e.currentTarget as HTMLVideoElement;
                            if (v.paused) v.play().catch(() => {}); else v.pause();
                          }}
                        />
                        <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded pointer-events-none">
                          ▶ Video
                        </div>
                      </div>
                    ) : reward.imageUrl ? (
                      <div className="aspect-video bg-muted rounded overflow-hidden">
                        <img
                          src={reward.imageUrl}
                          alt={reward.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : null}
                    {reward.description && (
                      <p className="text-xs text-muted-foreground line-clamp-3">
                        {reward.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t-2 border-border">
                      <span className="text-xs text-muted-foreground">PRICE:</span>
                      <div className="flex items-center gap-1 coin-display">
                        {reward.isFree ? (
                          <span className="text-green-400 font-bold">FREE</span>
                        ) : (
                          <>
                            <Coins className="w-4 h-4" />
                            {reward.coinPrice}
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="px-2 h-8"
                      onClick={(e) => handleToggleLike(e, reward.id)}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          likedRewards.has(reward.id)
                            ? "fill-red-500 text-red-500"
                            : "text-muted-foreground"
                        }`}
                      />
                    </Button>
                    <Button
                      variant={canAfford ? "default" : "outline"}
                      className="flex-1"
                      disabled={!canAfford || !firstChild}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedReward(reward);
                      }}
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
            <DialogTitle className="text-primary text-base md:text-lg">Confirm Claim</DialogTitle>
          </DialogHeader>
          {selectedReward && (
            <div className="space-y-4 py-4">
              <div className="text-center">
                <h3 className="text-lg font-bold text-foreground">{selectedReward.title}</h3>
                <p className="text-xs md:text-sm text-muted-foreground mt-2 max-h-32 md:max-h-48 overflow-y-auto">{selectedReward.description}</p>
              </div>
              {selectedReward.videoUrl ? (
                <div className="w-full rounded overflow-hidden bg-black">
                  <video
                    src={selectedReward.videoUrl}
                    controls
                    autoPlay
                    muted
                    playsInline
                    {...{ 'webkit-playsinline': '' } as any}
                    className="w-full max-h-[40vh] object-contain"
                    preload="auto"
                    style={{ display: 'block' }}
                  />
                </div>
              ) : selectedReward.imageUrl ? (
                <div className="aspect-video bg-muted rounded overflow-hidden">
                  <img
                    src={selectedReward.imageUrl}
                    alt={selectedReward.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null}

              <div className="flex items-center justify-between p-4 pixel-border bg-background">
                <span className="text-sm">Cost:</span>
                <div className="flex items-center gap-1 coin-display">
                  <Coins className="w-4 h-4" />
                  {selectedReward.coinPrice}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReward(null)} className="text-xs md:text-sm px-2 md:px-4">
              Cancel
            </Button>
            <Button
              variant="default"
              onClick={handleClaim}
              disabled={claimMutation.isPending || !firstChild || !selectedReward || firstChild.coinBalance < selectedReward.coinPrice}
              className="text-xs md:text-sm px-2 md:px-4"
            >
              <Check className="w-4 h-4 mr-2" />
              <span className="text-xs md:text-sm">{claimMutation.isPending ? "Claiming..." : "Claim"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
