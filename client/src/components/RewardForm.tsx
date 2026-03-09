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
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState<string>("");
  const [useVideo, setUseVideo] = useState(false);
  const [soundPreview, setSoundPreview] = useState<string | null>(null);
  const [customSoundUrl, setCustomSoundUrl] = useState<string>("");
  const [useCustomSound, setUseCustomSound] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [isFree, setIsFree] = useState(false);

  // Fetch all children
  const { data: childrenList = [] } = trpc.child.list.useQuery();
  
  // Upload mutations
  const uploadImageMutation = trpc.upload.rewardImage.useMutation();
  const uploadVideoMutation = trpc.upload.rewardVideo.useMutation();

  // Initialize form with editing reward data
  useEffect(() => {
    if (editingReward) {
      setImageUrl(editingReward.imageUrl || "");
      setImagePreview(editingReward.imageUrl || null);
      setVideoUrl(editingReward.videoUrl || "");
      setVideoPreview(editingReward.videoUrl || null);
      setUseVideo(!!editingReward.videoUrl);
      setCustomSoundUrl(editingReward.customSoundUrl || "");
      setSoundPreview(editingReward.customSoundUrl || null);
      setUseCustomSound(!!editingReward.customSoundUrl);
      setSelectedChildId(editingReward.childId?.toString() || "");
      setIsFree(editingReward.isFree || false);
    } else {
      // Reset form for create mode
      setImageUrl("");
      setImagePreview(null);
      setVideoUrl("");
      setVideoPreview(null);
      setUseVideo(false);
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

  const handleVideoUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.currentTarget.value;
    setVideoUrl(url);
    if (url && isValidUrl(url)) {
      setVideoPreview(url);
    } else if (!url) {
      setVideoPreview(null);
    }
  };

  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 50MB for video)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("Video file is too large. Maximum size is 50MB.");
      e.target.value = "";
      return;
    }

    setIsUploadingVideo(true);
    setVideoUploadProgress("Reading file...");

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          setVideoUploadProgress("Uploading to server...");
          const base64 = (event.target?.result as string).split(',')[1];
          const result = await uploadVideoMutation.mutateAsync({
            filename: file.name,
            base64,
            mimeType: file.type,
          });
          setVideoUrl(result.url);
          setVideoPreview(result.url);
          setVideoUploadProgress("");
          toast.success("Video uploaded successfully!");
        } catch (err: any) {
          toast.error(err?.message || "Failed to upload video");
          setVideoUploadProgress("");
        } finally {
          setIsUploadingVideo(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      toast.error("Failed to read video file");
      setIsUploadingVideo(false);
      setVideoUploadProgress("");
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
    const finalVideoUrl = videoUrl || undefined;
    const soundUrl = customSoundUrl || undefined;

    const data = {
      childId: parseInt(selectedChildId),
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      coinPrice: isFree ? 0 : (parseInt(formData.get("coinPrice") as string) || 0),
      imageUrl: finalImageUrl,
      videoUrl: finalVideoUrl,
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

  const isSubmitting = isLoading || createMutation.isPending || updateMutation.isPending || uploadImageMutation.isPending || isUploadingVideo;

  return (
    <div className="space-y-4">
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
              <p className="text-xs font-semibold text-purple-300 mb-2">📸 Image Preview:</p>
              <img src={imagePreview} alt="Preview" className="w-full h-auto max-h-40 object-cover rounded" />
            </div>
          )}

          {/* ── VIDEO SECTION ── */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="useVideo"
              checked={useVideo}
              onChange={(e) => {
                setUseVideo(e.target.checked);
                if (!e.target.checked) {
                  setVideoUrl("");
                  setVideoPreview(null);
                }
              }}
              className="w-4 h-4 cursor-pointer accent-purple-500"
            />
            <Label htmlFor="useVideo" className="cursor-pointer text-purple-300 font-semibold">
              🎬 Add Video
            </Label>
          </div>

          {useVideo && (
            <div className="border border-purple-500/20 rounded-lg p-3 bg-purple-900/10 space-y-3">
              {/* Video URL */}
              <div>
                <Label htmlFor="videoUrl" className="text-purple-300 text-sm">
                  Video URL
                </Label>
                <Input
                  id="videoUrl"
                  type="url"
                  placeholder="https://example.com/video.mp4"
                  className="mt-2 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-gray-500"
                  value={videoUrl}
                  onChange={handleVideoUrlChange}
                />
              </div>

              {/* Video Upload */}
              <div>
                <Label htmlFor="videoFile" className="text-purple-300 text-sm">
                  Or Upload Video
                </Label>
                <Input
                  id="videoFile"
                  name="videoFile"
                  type="file"
                  accept="video/mp4,video/webm,video/ogg,video/mov,video/quicktime"
                  className="mt-2 bg-slate-800/50 border-purple-500/30 text-white"
                  onChange={handleVideoFileChange}
                  disabled={isUploadingVideo}
                />
                <p className="text-xs text-gray-400 mt-1">MP4, WebM, MOV (max 50MB)</p>
                {isUploadingVideo && (
                  <p className="text-xs text-yellow-400 mt-1 animate-pulse">⏳ {videoUploadProgress}</p>
                )}
              </div>

              {/* Video Preview */}
              {videoPreview && (
                <div className="rounded border-2 border-purple-500/50 p-3 bg-purple-900/20">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-semibold text-purple-300">🎬 Video Preview:</p>
                    <button
                      type="button"
                      onClick={() => { setVideoUrl(""); setVideoPreview(null); }}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      ✕ Remove
                    </button>
                  </div>
                  <video
                    src={videoPreview}
                    controls
                    className="w-full rounded max-h-48"
                    preload="metadata"
                  />
                </div>
              )}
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
