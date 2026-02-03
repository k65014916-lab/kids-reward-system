import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface RewardFormProps {
  editingReward?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function RewardForm({ editingReward, onSuccess, onCancel }: RewardFormProps) {
  const utils = trpc.useUtils();
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [soundPreview, setSoundPreview] = useState<string | null>(null);
  const [customSoundUrl, setCustomSoundUrl] = useState<string>("");
  const [useCustomSound, setUseCustomSound] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string>("");

  // Fetch all children
  const { data: childrenList = [] } = trpc.child.list.useQuery();

  // Initialize form with editing reward data
  useEffect(() => {
    if (editingReward) {
      setImageUrl(editingReward.imageUrl || "");
      setImagePreview(editingReward.imageUrl || null);
      setCustomSoundUrl(editingReward.customSoundUrl || "");
      setSoundPreview(editingReward.customSoundUrl || null);
      setUseCustomSound(!!editingReward.customSoundUrl);
      setSelectedChildId(editingReward.childId?.toString() || "");
    }
  }, [editingReward]);

  const createMutation = trpc.reward.create.useMutation({
    onSuccess: () => {
      toast.success("Reward created successfully!");
      utils.reward.list.invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateMutation = trpc.reward.update.useMutation({
    onSuccess: () => {
      toast.success("Reward updated successfully!");
      utils.reward.list.invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.currentTarget.value;
    setImageUrl(url);
    if (url && isValidUrl(url)) {
      setImagePreview(url);
    } else if (!url) {
      setImagePreview(null);
    }
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const imageFile = formData.get("imageFile") as File;
    let imageUrl = formData.get("imageUrl") as string;

    try {
      if (imageFile && imageFile.size > 0) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const base64 = (event.target?.result as string).split(',')[1];
            const uploadResult = await trpc.upload.rewardImage.useMutation().mutateAsync({
              filename: imageFile.name,
              base64: base64,
              mimeType: imageFile.type,
            });
            imageUrl = uploadResult.url;
            submitForm(formData, imageUrl);
          } catch (err) {
            toast.error("Failed to upload image");
            setIsLoading(false);
          }
        };
        reader.readAsDataURL(imageFile);
        return;
      }

      submitForm(formData, imageUrl);
    } catch (error) {
      toast.error("Failed to process form");
      setIsLoading(false);
    }
  };

  const submitForm = (formData: FormData, uploadedImageUrl: string) => {
    const finalImageUrl = uploadedImageUrl || imageUrl || undefined;
    const soundUrl = customSoundUrl || undefined;
    
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      coinPrice: parseInt(formData.get("coinPrice") as string),
      imageUrl: finalImageUrl,
      customSoundUrl: soundUrl,
      isAvailable: formData.get("isAvailable") === "true",
      childId: selectedChildId ? parseInt(selectedChildId) : undefined,
    };

    if (editingReward) {
      updateMutation.mutate({ id: editingReward.id, ...data });
    } else {
      createMutation.mutate(data);
    }
    setIsLoading(false);
  };

  const isSubmitting = isLoading || createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-card p-6 pixel-border rounded">
      <div>
        <Label htmlFor="childId">Assign to Child *</Label>
        <Select value={selectedChildId} onValueChange={setSelectedChildId}>
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Select a child..." />
          </SelectTrigger>
          <SelectContent>
            {childrenList.map((child: any) => (
              <SelectItem key={child.id} value={child.id.toString()}>
                {child.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="title">Title *</Label>
        <Input 
          id="title" 
          name="title" 
          required 
          className="mt-1" 
          placeholder="PlayStation 5"
          defaultValue={editingReward?.title || ""}
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea 
          id="description" 
          name="description" 
          className="mt-1 h-20" 
          placeholder="Describe the reward..."
          defaultValue={editingReward?.description || ""}
        />
      </div>

      <div>
        <Label htmlFor="coinPrice">Coin Price *</Label>
        <Input 
          id="coinPrice" 
          name="coinPrice" 
          type="number" 
          min="1" 
          required 
          className="mt-1" 
          placeholder="500"
          defaultValue={editingReward?.coinPrice || ""}
        />
      </div>

      <div>
        <Label htmlFor="imageUrl">Image URL (optional)</Label>
        <Input
          id="imageUrl"
          name="imageUrl"
          type="url"
          placeholder="https://example.com/image.jpg"
          className="mt-1"
          value={imageUrl}
          onChange={handleImageUrlChange}
        />
      </div>

      <div>
        <Label htmlFor="imageFile">Or Upload Image</Label>
        <Input id="imageFile" name="imageFile" type="file" accept="image/*" className="mt-1" onChange={handleImageChange} />
        <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WebP (max 5MB)</p>
      </div>

      {imagePreview && (
        <div className="mt-4 rounded border-2 border-accent/50 p-2 bg-accent/5">
          <p className="text-xs font-semibold text-accent mb-2">📸 Preview:</p>
          <img src={imagePreview} alt="Preview" className="w-full h-auto max-h-40 object-cover rounded" />
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="useCustomSound"
          checked={useCustomSound}
          onChange={(e) => setUseCustomSound(e.target.checked)}
          className="w-4 h-4 cursor-pointer"
        />
        <Label htmlFor="useCustomSound" className="cursor-pointer">🎵 Custom Sound Effect</Label>
      </div>

      {useCustomSound && (
        <>
          <div>
            <Label htmlFor="soundFile">Upload Sound File</Label>
            <Input
              id="soundFile"
              name="soundFile"
              type="file"
              accept="audio/mpeg,audio/wav,audio/ogg"
              className="mt-1"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    setSoundPreview(event.target?.result as string);
                    setCustomSoundUrl(event.target?.result as string);
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
            <p className="text-xs text-muted-foreground mt-1">MP3, WAV, OGG (max 5MB)</p>
          </div>

          <div>
            <Label htmlFor="customSoundUrl">Or Paste Sound URL</Label>
            <Input
              id="customSoundUrl"
              type="url"
              placeholder="https://example.com/sound.mp3"
              className="mt-1"
              value={customSoundUrl}
              onChange={(e) => {
                const url = e.currentTarget.value;
                setCustomSoundUrl(url);
                if (url && isValidUrl(url)) {
                  setSoundPreview(url);
                } else if (!url) {
                  setSoundPreview(null);
                }
              }}
            />
          </div>
        </>
      )}

      {soundPreview && useCustomSound && (
        <div className="mt-4 rounded border-2 border-primary/50 p-2 bg-primary/5">
          <p className="text-xs font-semibold text-primary mb-2">🔊 Sound Preview:</p>
          <audio controls className="w-full" src={soundPreview} />
        </div>
      )}

      <div>
        <Label htmlFor="isAvailable">Availability</Label>
        <Select name="isAvailable" defaultValue={editingReward?.isAvailable !== false ? "true" : "false"}>
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="true">Available</SelectItem>
            <SelectItem value="false">Hidden</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? (editingReward ? "Updating..." : "Creating...") : (editingReward ? "Update Reward" : "Create Reward")}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
