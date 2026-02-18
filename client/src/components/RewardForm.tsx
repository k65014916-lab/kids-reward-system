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
import {
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { X } from "lucide-react";

interface RewardFormProps {
  editingReward?: any;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function RewardForm({ editingReward, isOpen, onOpenChange, onSuccess }: RewardFormProps) {
  const utils = trpc.useUtils();
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [soundPreview, setSoundPreview] = useState<string | null>(null);
  const [customSoundUrl, setCustomSoundUrl] = useState<string>("");
  const [useCustomSound, setUseCustomSound] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [isFree, setIsFree] = useState(false);

  // Fetch all children
  const { data: childrenList = [] } = trpc.child.list.useQuery();
  
  // Upload mutations
  const uploadImageMutation = trpc.upload.rewardImage.useMutation();

  // Initialize form with editing reward data
  useEffect(() => {
    if (editingReward) {
      setImageUrl(editingReward.imageUrl || "");
      setImagePreview(editingReward.imageUrl || null);
      setCustomSoundUrl(editingReward.customSoundUrl || "");
      setSoundPreview(editingReward.customSoundUrl || null);
      setUseCustomSound(!!editingReward.customSoundUrl);
      setSelectedChildId(editingReward.childId?.toString() || "");
      setIsFree(editingReward.isFree || false);
    } else {
      // Reset form for create mode
      setImageUrl("");
      setImagePreview(null);
      setCustomSoundUrl("");
      setSoundPreview(null);
      setUseCustomSound(false);
      setSelectedChildId("");
      setIsFree(false);
    }
  }, [editingReward, isOpen]);

  const createMutation = trpc.reward.create.useMutation({
    onSuccess: () => {
      toast.success("Reward created successfully!");
      utils.reward.list.invalidate();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateMutation = trpc.reward.update.useMutation({
    onSuccess: () => {
      toast.success("Reward updated successfully!");
      utils.reward.list.invalidate();
      onOpenChange(false);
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

    if (!selectedChildId) {
      toast.error("Please select a child");
      return;
    }

    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const imageFile = formData.get("imageFile") as File;
    let finalImageUrl = formData.get("imageUrl") as string;

    try {
      if (imageFile && imageFile.size > 0) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const base64 = (event.target?.result as string).split(',')[1];
            const uploadResult = await uploadImageMutation.mutateAsync({
              filename: imageFile.name,
              base64: base64,
              mimeType: imageFile.type,
            });
            finalImageUrl = uploadResult.url;
            submitForm(formData, finalImageUrl);
          } catch (err: any) {
            console.error("Upload error:", err);
            toast.error(err?.message || "Failed to upload image");
            setIsLoading(false);
          }
        };
        reader.readAsDataURL(imageFile);
        return;
      }

      submitForm(formData, finalImageUrl);
    } catch (error: any) {
      console.error("Form error:", error);
      toast.error("Failed to process form");
      setIsLoading(false);
    }
  };

  const submitForm = (formData: FormData, uploadedImageUrl: string) => {
    const finalImageUrl = uploadedImageUrl || imageUrl || undefined;
    const soundUrl = customSoundUrl || undefined;

    const data = {
      childId: parseInt(selectedChildId),
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      coinPrice: isFree ? 0 : (parseInt(formData.get("coinPrice") as string) || 0),
      imageUrl: finalImageUrl,
      customSoundUrl: soundUrl,
      isFree: isFree,
    };

    if (editingReward) {
      updateMutation.mutate({ id: editingReward.id, ...data });
    } else {
      createMutation.mutate(data);
    }
    setIsLoading(false);
  };

  const isSubmitting = isLoading || createMutation.isPending || updateMutation.isPending || uploadImageMutation.isPending;

  return (
    <div className="space-y-4">
      <div className="flex flex-row items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-purple-300">
          {editingReward ? "Edit Reward" : "Create New Reward"}
        </h2>
        <DialogClose asChild>
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
            <X size={20} />
          </Button>
        </DialogClose>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
          {/* Child Selection */}
          <div>
            <Label htmlFor="childId" className="text-purple-300 font-semibold">
              Assign to Child *
            </Label>
            <Select value={selectedChildId} onValueChange={setSelectedChildId}>
              <SelectTrigger className="mt-2 bg-slate-800/50 border-purple-500/30 text-white">
                <SelectValue placeholder="Choose a child..." />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-purple-500/30">
                {childrenList?.map((child) => (
                  <SelectItem key={child.id} value={child.id.toString()} className="text-white">
                    {child.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div>
            <Label htmlFor="title" className="text-purple-300 font-semibold">
              Reward Title *
            </Label>
            <Input
              id="title"
              name="title"
              required
              className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500"
              placeholder="PlayStation 5"
              defaultValue={editingReward?.title || ""}
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="text-purple-300 font-semibold">
              Description
            </Label>
            <Textarea
              id="description"
              name="description"
              className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500 h-20"
              placeholder="Describe the reward..."
              defaultValue={editingReward?.description || ""}
            />
          </div>

          {/* Free Reward Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isFree"
              checked={isFree}
              onChange={(e) => setIsFree(e.target.checked)}
              className="w-4 h-4 cursor-pointer accent-purple-500"
            />
            <Label htmlFor="isFree" className="cursor-pointer text-purple-300 font-semibold">
              🎁 Free Reward (no coins needed)
            </Label>
          </div>

          {/* Coin Price */}
          <div>
            <Label htmlFor="coinPrice" className="text-purple-300 font-semibold">
              Coin Price {isFree ? "(disabled for free rewards)" : "*"}
            </Label>
            <Input
              id="coinPrice"
              name="coinPrice"
              type="number"
              min="1"
              required={!isFree}
              disabled={isFree}
              className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500 disabled:opacity-50"
              placeholder="500"
              defaultValue={editingReward?.coinPrice || ""}
            />
          </div>

          {/* Image URL */}
          <div>
            <Label htmlFor="imageUrl" className="text-purple-300 font-semibold">
              Image URL (optional)
            </Label>
            <Input
              id="imageUrl"
              name="imageUrl"
              type="url"
              placeholder="https://example.com/image.jpg"
              className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500"
              value={imageUrl}
              onChange={handleImageUrlChange}
            />
          </div>

          {/* Image Upload */}
          <div>
            <Label htmlFor="imageFile" className="text-purple-300 font-semibold">
              Or Upload Image
            </Label>
            <Input
              id="imageFile"
              name="imageFile"
              type="file"
              accept="image/*"
              className="mt-2 bg-slate-800/50 border-purple-500/30 text-white"
              onChange={handleImageChange}
            />
            <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP (max 5MB)</p>
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="mt-4 rounded border-2 border-purple-500/50 p-3 bg-purple-900/20">
              <p className="text-xs font-semibold text-purple-300 mb-2">📸 Preview:</p>
              <img src={imagePreview} alt="Preview" className="w-full h-auto max-h-40 object-cover rounded" />
            </div>
          )}

          {/* Custom Sound */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="useCustomSound"
              checked={useCustomSound}
              onChange={(e) => setUseCustomSound(e.target.checked)}
              className="w-4 h-4 cursor-pointer accent-purple-500"
            />
            <Label htmlFor="useCustomSound" className="cursor-pointer text-purple-300 font-semibold">
              🎵 Custom Sound Effect
            </Label>
          </div>

          {useCustomSound && (
            <>
              <div>
                <Label htmlFor="soundFile" className="text-purple-300 font-semibold">
                  Upload Sound File
                </Label>
                <Input
                  id="soundFile"
                  name="soundFile"
                  type="file"
                  accept="audio/mpeg,audio/wav,audio/ogg"
                  className="mt-2 bg-slate-800/50 border-purple-500/30 text-white"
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
                <p className="text-xs text-gray-400 mt-1">MP3, WAV, OGG (max 5MB)</p>
              </div>

              <div>
                <Label htmlFor="customSoundUrl" className="text-purple-300 font-semibold">
                  Or Paste Sound URL
                </Label>
                <Input
                  id="customSoundUrl"
                  type="url"
                  placeholder="https://example.com/sound.mp3"
                  className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500"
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

          {/* Sound Preview - Only show when editing */}
          {soundPreview && useCustomSound && editingReward && (
            <div className="mt-4 rounded border-2 border-purple-500/50 p-3 bg-purple-900/20">
              <p className="text-xs font-semibold text-purple-300 mb-2">🔊 Sound Preview:</p>
              <audio controls className="w-full" src={soundPreview} />
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm md:text-base px-2 sm:px-4"
            >
              {isSubmitting ? (editingReward ? "Updating..." : "Creating...") : (editingReward ? "Update Reward" : "Create Reward")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-purple-500/30 text-purple-300 hover:bg-purple-900/20 text-xs sm:text-sm md:text-base px-2 sm:px-4"
            >
              Cancel
            </Button>
          </div>
        </form>
    </div>
  );
}
