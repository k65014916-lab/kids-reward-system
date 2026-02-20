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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { X } from "lucide-react";

interface TaskFormProps {
  editingTask?: any;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function TaskForm({ editingTask, isOpen, onOpenChange, onSuccess }: TaskFormProps) {
  const utils = trpc.useUtils();
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [soundPreview, setSoundPreview] = useState<string | null>(null);
  const [customSoundUrl, setCustomSoundUrl] = useState<string>("");
  const [useCustomSound, setUseCustomSound] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [isHot, setIsHot] = useState(false);
  const [isTemporary, setIsTemporary] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState<string>("60");
  const [isRecurring, setIsRecurring] = useState(false);

  // Fetch all children
  const { data: childrenList = [] } = trpc.child.list.useQuery();

  // Initialize form with editing task data
  useEffect(() => {
    if (editingTask) {
      setImageUrl(editingTask.imageUrl || "");
      setImagePreview(editingTask.imageUrl || null);
      setCustomSoundUrl(editingTask.customSoundUrl || "");
      setSoundPreview(editingTask.customSoundUrl || null);
      setUseCustomSound(!!editingTask.customSoundUrl);
      setSelectedChildId(editingTask.childId?.toString() || "");
      setIsHot(editingTask.isHot || false);
      setIsTemporary(editingTask.isTemporary || false);
      setDurationMinutes(editingTask.durationMinutes?.toString() || "60");
      setIsRecurring(editingTask.isRecurring || false);
    } else {
      // Reset form for create mode
      setImageUrl("");
      setImagePreview(null);
      setCustomSoundUrl("");
      setSoundPreview(null);
      setUseCustomSound(false);
      setSelectedChildId("");
      setIsHot(false);
      setIsTemporary(false);
      setDurationMinutes("60");
      setIsRecurring(false);
    }
  }, [editingTask, isOpen]);

  const createMutation = trpc.task.create.useMutation({
    onSuccess: () => {
      toast.success("Task created successfully!");
      utils.task.list.invalidate();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateMutation = trpc.task.update.useMutation({
    onSuccess: () => {
      toast.success("Task updated successfully!");
      utils.task.list.invalidate();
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
    let imageUrl = formData.get("imageUrl") as string;

    try {
      if (imageFile && imageFile.size > 0) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const base64 = (event.target?.result as string).split(',')[1];
            const uploadResult = await trpc.upload.taskImage.useMutation().mutateAsync({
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
      childId: parseInt(selectedChildId),
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      coinReward: parseInt(formData.get("coinReward") as string),
      imageUrl: finalImageUrl,
      customSoundUrl: soundUrl,
      isHot: isHot,
      isTemporary: isTemporary,
      durationMinutes: isTemporary ? parseInt(durationMinutes) : undefined,
      isRecurring: isRecurring,
    };

    if (editingTask) {
      updateMutation.mutate({ id: editingTask.id, ...data });
    } else {
      createMutation.mutate(data);
    }
    setIsLoading(false);
  };

  const isSubmitting = isLoading || createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-gradient-to-br from-cyan-900/40 to-blue-900/40 border-cyan-500/30 flex flex-col max-h-[90vh]">
        <DialogHeader className="flex flex-row items-center justify-between flex-shrink-0">
          <DialogTitle className="text-2xl font-bold text-cyan-300">
            {editingTask ? "Edit Task" : "Create New Task"}
          </DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
              <X size={20} />
            </Button>
          </DialogClose>
        </DialogHeader>

        <form id="task-form" onSubmit={handleSubmit} className="space-y-4 overflow-y-auto flex-1 pr-4">
          {/* Child Selection */}
          <div>
            <Label htmlFor="childId" className="text-cyan-300 font-semibold">
              Assign to Child *
            </Label>
            <Select value={selectedChildId} onValueChange={setSelectedChildId}>
              <SelectTrigger className="mt-2 bg-slate-800/50 border-cyan-500/30 text-white">
                <SelectValue placeholder="Choose a child..." />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-cyan-500/30">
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
            <Label htmlFor="title" className="text-cyan-300 font-semibold">
              Task Title *
            </Label>
            <Input
              id="title"
              name="title"
              required
              className="mt-2 bg-slate-800/50 border-cyan-500/30 text-white placeholder:text-gray-500"
              placeholder="Clean Your Room"
              defaultValue={editingTask?.title || ""}
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="text-cyan-300 font-semibold">
              Description
            </Label>
            <Textarea
              id="description"
              name="description"
              className="mt-2 bg-slate-800/50 border-cyan-500/30 text-white placeholder:text-gray-500 h-20"
              placeholder="Describe the task..."
              defaultValue={editingTask?.description || ""}
            />
          </div>

          {/* Coin Reward */}
          <div>
            <Label htmlFor="coinReward" className="text-cyan-300 font-semibold">
              Coin Reward *
            </Label>
            <Input
              id="coinReward"
              name="coinReward"
              type="number"
              min="1"
              required
              className="mt-2 bg-slate-800/50 border-cyan-500/30 text-white placeholder:text-gray-500"
              placeholder="50"
              defaultValue={editingTask?.coinReward || ""}
            />
          </div>

          {/* Hot Task Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isHot"
              checked={isHot}
              onChange={(e) => setIsHot(e.target.checked)}
              className="w-4 h-4 cursor-pointer accent-cyan-500"
            />
            <Label htmlFor="isHot" className="cursor-pointer text-cyan-300 font-semibold">
              🔥 Hot Task (Urgent/High Priority)
            </Label>
          </div>

          {/* Temporary Task Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isTemporary"
              checked={isTemporary}
              onChange={(e) => setIsTemporary(e.target.checked)}
              className="w-4 h-4 cursor-pointer accent-cyan-500"
            />
            <Label htmlFor="isTemporary" className="cursor-pointer text-cyan-300 font-semibold">
              ⏱️ Temporary Task (Limited Time)
            </Label>
          </div>

          {/* Recurring Task Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isRecurring"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="w-4 h-4 cursor-pointer accent-cyan-500"
            />
            <Label htmlFor="isRecurring" className="cursor-pointer text-cyan-300 font-semibold">
              🔄 Повторяющееся задание (Auto-republish after approval)
            </Label>
          </div>

          {/* Duration Selection */}
          {isTemporary && (
            <div>
              <Label htmlFor="duration" className="text-cyan-300 font-semibold">
                Task Duration *
              </Label>
              <Select value={durationMinutes} onValueChange={setDurationMinutes}>
                <SelectTrigger className="mt-2 bg-slate-800/50 border-cyan-500/30 text-white">
                  <SelectValue placeholder="Select duration..." />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-cyan-500/30">
                  <SelectItem value="60" className="text-white">1 hour</SelectItem>
                  <SelectItem value="120" className="text-white">2 hours</SelectItem>
                  <SelectItem value="240" className="text-white">4 hours</SelectItem>
                  <SelectItem value="480" className="text-white">8 hours</SelectItem>
                  <SelectItem value="1440" className="text-white">24 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Image URL */}
          <div>
            <Label htmlFor="imageUrl" className="text-cyan-300 font-semibold">
              Image URL (optional)
            </Label>
            <Input
              id="imageUrl"
              name="imageUrl"
              type="url"
              placeholder="https://example.com/image.jpg"
              className="mt-2 bg-slate-800/50 border-cyan-500/30 text-white placeholder:text-gray-500"
              value={imageUrl}
              onChange={handleImageUrlChange}
            />
          </div>

          {/* Image Upload */}
          <div>
            <Label htmlFor="imageFile" className="text-cyan-300 font-semibold">
              Or Upload Image
            </Label>
            <Input
              id="imageFile"
              name="imageFile"
              type="file"
              accept="image/*"
              className="mt-2 bg-slate-800/50 border-cyan-500/30 text-white"
              onChange={handleImageChange}
            />
            <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP (max 5MB)</p>
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="mt-4 rounded border-2 border-cyan-500/50 p-3 bg-cyan-900/20">
              <p className="text-xs font-semibold text-cyan-300 mb-2">📸 Preview:</p>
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
              className="w-4 h-4 cursor-pointer accent-cyan-500"
            />
            <Label htmlFor="useCustomSound" className="cursor-pointer text-cyan-300 font-semibold">
              🎵 Custom Sound Effect
            </Label>
          </div>

          {useCustomSound && (
            <>
              <div>
                <Label htmlFor="soundFile" className="text-cyan-300 font-semibold">
                  Upload Sound File
                </Label>
                <Input
                  id="soundFile"
                  name="soundFile"
                  type="file"
                  accept="audio/mpeg,audio/wav,audio/ogg"
                  className="mt-2 bg-slate-800/50 border-cyan-500/30 text-white"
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
                <Label htmlFor="customSoundUrl" className="text-cyan-300 font-semibold">
                  Or Paste Sound URL
                </Label>
                <Input
                  id="customSoundUrl"
                  type="url"
                  placeholder="https://example.com/sound.mp3"
                  className="mt-2 bg-slate-800/50 border-cyan-500/30 text-white placeholder:text-gray-500"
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
          {soundPreview && useCustomSound && editingTask && (
            <div className="mt-4 rounded border-2 border-cyan-500/50 p-3 bg-cyan-900/20">
              <p className="text-xs font-semibold text-cyan-300 mb-2">🔊 Sound Preview:</p>
              <audio controls className="w-full" src={soundPreview} />
            </div>
          )}

        </form>
        
        {/* Submit Buttons - Outside scrollable area */}
        <div className="flex gap-2 pt-4 border-t border-cyan-500/20 flex-shrink-0">
          <Button
            type="submit"
            form="task-form"
            disabled={isSubmitting}
            className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs sm:text-sm md:text-base px-2 sm:px-4"
          >
            {isSubmitting ? (editingTask ? "Updating..." : "Creating...") : (editingTask ? "Update Task" : "Create Task")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 border-cyan-500/30 text-cyan-300 hover:bg-cyan-900/20 text-xs sm:text-sm md:text-base px-2 sm:px-4"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
