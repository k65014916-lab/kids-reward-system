import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Coins, Plus, Trash2, Edit, Gift, Heart, Eye } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { RewardForm } from "@/components/RewardForm";

// Rewards Management Component
export function RewardsManagement() {
  const { data: rewards } = trpc.reward.list.useQuery();
  const utils = trpc.useUtils();
  const [editingReward, setEditingReward] = useState<any>(null);
  const [editRewardOpen, setEditRewardOpen] = useState(false);
  const [addRewardOpen, setAddRewardOpen] = useState(false);
  const [rewardStats, setRewardStats] = useState<Record<number, { totalViews: number; totalLikes: number }>>({});
  
  // Move mutation to component top level
  const markAsViewedMutation = trpc.reward.markAsViewed.useMutation();

  // Memoize reward IDs to prevent unnecessary re-renders
  const rewardIds = useMemo(() => rewards?.map(r => r.id) || [], [rewards]);

  // Load stats for all rewards - only when reward IDs change
  useEffect(() => {
    if (!rewardIds.length) return;

    const loadStats = async () => {
      for (const rewardId of rewardIds) {
        if (!rewardStats[rewardId]) {
          try {
            // Use tRPC directly to fetch stats
            const response = await fetch(`/api/trpc/reward.getStats?input=${encodeURIComponent(JSON.stringify({ rewardId }))}`);
            const data = await response.json();
            if (data.result?.data) {
              setRewardStats(prev => {
                // Only update if not already set
                if (prev[rewardId]) return prev;
                return { ...prev, [rewardId]: data.result.data };
              });
            }
          } catch (error) {
            console.error(`Failed to load stats for reward ${rewardId}:`, error);
          }
        }
      }
    };

    loadStats();
  }, [rewardIds]); // Only depend on rewardIds, not rewardStats

  const deleteRewardMutation = trpc.reward.delete.useMutation({
    onSuccess: () => {
      toast.success("Reward deleted!");
      utils.reward.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      {/* Header with Add Button - Mobile optimized */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 md:gap-4">
        <h2 className="text-base md:text-xl text-primary font-bold">Loot Factory</h2>
        <Dialog open={addRewardOpen} onOpenChange={setAddRewardOpen}>
          <DialogTrigger asChild>
            <Button className="pixel-button w-full md:w-auto text-xs md:text-base py-2 md:py-2.5">
              <Plus className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              ADD REWARD
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Reward</DialogTitle>
            </DialogHeader>
            <RewardForm isOpen={addRewardOpen} onOpenChange={setAddRewardOpen} editingReward={null} onSuccess={() => {
              utils.reward.list.invalidate();
              setAddRewardOpen(false);
            }} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Rewards Grid - Mobile optimized */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-4">
        {rewards?.map((reward) => {
          const handleRewardClick = () => {
            // Mark reward as viewed by parent
            markAsViewedMutation.mutate({ rewardId: reward.id });
          };
          return (
          <Card key={reward.id} className="pixel-border cursor-pointer" onClick={handleRewardClick}>
            {/* Card Header - Compact on mobile */}
            <CardHeader className="p-2 md:p-4">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-xs md:text-sm line-clamp-2 flex-1">{reward.title}</CardTitle>
                <Badge 
                  variant={reward.isAvailable ? "default" : "secondary"} 
                  className="text-[9px] md:text-xs whitespace-nowrap flex-shrink-0"
                >
                  {reward.isAvailable ? "✓" : "✗"}
                </Badge>
              </div>
            </CardHeader>

            {/* Card Content - Compact on mobile */}
            <CardContent className="space-y-1.5 md:space-y-3 p-2 md:p-4 pt-0 md:pt-0">
              {/* Description */}
              {reward.description && (
                <p className="text-[9px] md:text-xs text-muted-foreground line-clamp-2">{reward.description}</p>
              )}

              {/* Media - Video or Image */}
              {reward.videoUrl ? (
                <div className="relative w-full h-16 md:h-32 rounded border border-border overflow-hidden bg-black flex items-center justify-center">
                  <video
                    src={reward.videoUrl}
                    className="w-full h-full object-contain"
                    preload="auto"
                    muted
                    playsInline
                    {...{ 'webkit-playsinline': 'webkit-playsinline' } as any}
                    onCanPlay={(e) => { (e.currentTarget as HTMLVideoElement).currentTime = 0.001; }}
                  />
                  <div className="absolute bottom-0.5 right-0.5 bg-black/60 text-white text-[8px] px-1 py-0.5 rounded pointer-events-none">
                    ▶
                  </div>
                </div>
              ) : reward.imageUrl ? (
                <img
                  src={reward.imageUrl}
                  alt={reward.title}
                  className="w-full h-16 md:h-32 object-cover rounded border border-border"
                />
              ) : null}

              {/* Price */}
              <div className="flex items-center justify-between bg-background/50 p-1.5 md:p-2 rounded">
                <span className="text-[9px] md:text-xs text-muted-foreground">Price:</span>
                <div className="coin-display flex items-center gap-0.5 md:gap-1">
                  <Coins className="w-3 h-3 md:w-4 md:h-4" />
                  <span className="text-xs md:text-base font-semibold">{reward.coinPrice}</span>
                </div>
              </div>

              {/* Statistics - Views and Likes */}
              {rewardStats[reward.id] && (
                <div className="flex gap-2 pt-1 md:pt-2">
                  <div className="flex items-center gap-1 bg-background/50 px-1.5 md:px-2 py-1 rounded text-[9px] md:text-xs flex-1">
                    <Eye className="w-3 h-3 text-blue-500" />
                    <span className="text-muted-foreground">{rewardStats[reward.id].totalViews}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-background/50 px-1.5 md:px-2 py-1 rounded text-[9px] md:text-xs flex-1">
                    <Heart className="w-3 h-3 text-red-500 fill-red-500" />
                    <span className="text-muted-foreground">{rewardStats[reward.id].totalLikes}</span>
                  </div>
                </div>
              )}

              {/* Buttons - Stack vertically on mobile */}
              <div className="flex flex-col md:flex-row gap-1 md:gap-2 pt-1 md:pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingReward(reward);
                    setEditRewardOpen(true);
                  }}
                  className="text-[10px] md:text-xs h-8 md:h-9 flex-1"
                >
                  <Edit className="w-2.5 h-2.5 md:w-3 md:h-3" />
                  <span className="hidden md:inline ml-1">EDIT</span>
                  <span className="md:hidden">Edit</span>
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteRewardMutation.mutate({ id: reward.id })}
                  disabled={deleteRewardMutation.isPending}
                  className="text-[10px] md:text-xs h-8 md:h-9 flex-1"
                >
                  <Trash2 className="w-2.5 h-2.5 md:w-3 md:h-3" />
                  <span className="hidden md:inline ml-1">DELETE</span>
                  <span className="md:hidden">Delete</span>
                </Button>
              </div>
            </CardContent>
          </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {rewards?.length === 0 && (
        <Card className="pixel-border">
          <CardContent className="text-center py-8">
            <Gift className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No rewards yet. Create one to get started!</p>
          </CardContent>
        </Card>
      )}

      {/* Edit Reward Dialog */}
      <Dialog open={editRewardOpen} onOpenChange={setEditRewardOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Reward</DialogTitle>
          </DialogHeader>
          {editingReward && (
            <EditRewardForm
              reward={editingReward}
              onSuccess={() => {
                utils.reward.list.invalidate();
                setEditRewardOpen(false);
                setEditingReward(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Edit Reward Form Component
function EditRewardForm({ reward, onSuccess }: { reward: any; onSuccess: () => void }) {
  const [title, setTitle] = useState(reward.title);
  const [description, setDescription] = useState(reward.description || "");
  const [coinPrice, setCoinPrice] = useState(reward.coinPrice.toString());
  const [imageUrl, setImageUrl] = useState(reward.imageUrl || "");
  const [customSoundUrl, setCustomSoundUrl] = useState(reward.customSoundUrl || "");
  const [hasCustomSound, setHasCustomSound] = useState(!!reward.customSoundUrl);
  const [isAvailable, setIsAvailable] = useState(reward.isAvailable);

  const updateRewardMutation = trpc.reward.update.useMutation({
    onSuccess: () => {
      toast.success("Reward updated!");
      onSuccess();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateRewardMutation.mutate({
      id: reward.id,
      title,
      description,
      coinPrice: parseInt(coinPrice),
      imageUrl,
      customSoundUrl: hasCustomSound ? customSoundUrl : undefined,
      isAvailable,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="edit-title">Title</Label>
        <Input
          id="edit-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Reward title"
          required
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="edit-description">Description</Label>
        <Textarea
          id="edit-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Reward description"
          rows={3}
        />
      </div>

      {/* Coin Price */}
      <div className="space-y-2">
        <Label htmlFor="edit-price">Coin Price</Label>
        <Input
          id="edit-price"
          type="number"
          value={coinPrice}
          onChange={(e) => setCoinPrice(e.target.value)}
          placeholder="Price in coins"
          required
          min="1"
        />
      </div>

      {/* Image URL */}
      <div className="space-y-2">
        <Label htmlFor="edit-image">Image URL</Label>
        <Input
          id="edit-image"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://example.com/image.jpg"
        />
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Preview"
            className="w-full h-32 object-cover rounded border border-border"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        )}
      </div>

      {/* Custom Sound */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="edit-has-sound"
            checked={hasCustomSound}
            onChange={(e) => setHasCustomSound(e.target.checked)}
            className="rounded border-border cursor-pointer"
          />
          <Label htmlFor="edit-has-sound" className="cursor-pointer">Use Custom Sound</Label>
        </div>
        {hasCustomSound && (
          <>
            <div>
              <Label htmlFor="edit-sound-file">Upload Sound File</Label>
              <Input
                id="edit-sound-file"
                type="file"
                accept="audio/mpeg,audio/wav,audio/ogg"
                className="mt-1"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      setCustomSoundUrl(event.target?.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
              <p className="text-xs text-muted-foreground mt-1">MP3, WAV, OGG</p>
            </div>
            <div>
              <Label htmlFor="edit-sound-url">Or Sound URL</Label>
              <Input
                id="edit-sound-url"
                value={customSoundUrl}
                onChange={(e) => setCustomSoundUrl(e.target.value)}
                placeholder="https://example.com/sound.mp3"
              />
            </div>
          </>
        )}
      </div>

      {/* Availability */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="edit-available"
          checked={isAvailable}
          onChange={(e) => setIsAvailable(e.target.checked)}
          className="rounded border-border cursor-pointer"
        />
        <Label htmlFor="edit-available" className="cursor-pointer">Available</Label>
      </div>

      <Button type="submit" disabled={updateRewardMutation.isPending} className="w-full">
        {updateRewardMutation.isPending ? "Updating..." : "Update Reward"}
      </Button>
    </form>
  );
}
