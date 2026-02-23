import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Edit, ListTodo, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export function ParentTasksManagement() {
  const utils = trpc.useUtils();
  const { data: children } = trpc.child.list.useQuery();
  const { data: tasks, isLoading } = trpc.task.list.useQuery();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  
  // Form state for create
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coinReward, setCoinReward] = useState("");
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [taskType, setTaskType] = useState("normal");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioFileName, setAudioFileName] = useState("");
  const [isTemporary, setIsTemporary] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [isRecurring, setIsRecurring] = useState(false);

  // Form state for edit
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCoinReward, setEditCoinReward] = useState("");
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editAudioFile, setEditAudioFile] = useState<File | null>(null);
  const [editAudioFileName, setEditAudioFileName] = useState("");
  const [editAudioUrl, setEditAudioUrl] = useState("");
  const [editIsTemporary, setEditIsTemporary] = useState(false);
  const [editDurationMinutes, setEditDurationMinutes] = useState("60");
  const [isReposting, setIsReposting] = useState(false);

  const createTaskMutation = trpc.task.create.useMutation({
    onSuccess: () => {
      toast.success("Task created successfully!");
      setShowCreateDialog(false);
      setTitle("");
      setDescription("");
      setCoinReward("");
      setSelectedChildId("");
      setTaskType("normal");
      setImageFile(null);
      setImagePreview("");
      setAudioFile(null);
      setAudioFileName("");
      setIsTemporary(false);
      setDurationMinutes("60");
      setIsRecurring(false);
      utils.task.list.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const updateTaskMutation = trpc.task.update.useMutation({
    onSuccess: () => {
      toast.success("Task updated successfully!");
      setShowEditDialog(false);
      setEditingTask(null);
      utils.task.list.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const deleteTaskMutation = trpc.task.delete.useMutation({
    onSuccess: () => {
      toast.success("Task deleted successfully!");
      utils.task.list.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleCreateTask = async () => {
    if (!title || !coinReward || !selectedChildId) {
      toast.error("Please fill in all required fields");
      return;
    }

    let imageUrl = "";
    let audioUrl = "";

    if (imageFile) {
      const formData = new FormData();
      formData.append("file", imageFile);
      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();
        imageUrl = data.url;
      } catch (error) {
        toast.error("Failed to upload image");
        return;
      }
    }

    if (audioFile) {
      const formData = new FormData();
      formData.append("file", audioFile);
      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();
        audioUrl = data.url;
      } catch (error) {
        toast.error("Failed to upload audio");
        return;
      }
    }

    createTaskMutation.mutate({
      title,
      description,
      coinReward: parseInt(coinReward),
      childId: parseInt(selectedChildId),
      isHot: taskType === "hot",
      imageUrl: imageUrl || undefined,
      customSoundUrl: audioUrl || undefined,
      isTemporary,
      durationMinutes: isTemporary ? parseInt(durationMinutes) : undefined,
      isRecurring,
    });
  };

  const handleEditTask = async () => {
    if (!editTitle || !editCoinReward || !editingTask) {
      toast.error("Please fill in all required fields");
      return;
    }

    let imageUrl = editImageUrl;
    let audioUrl = editAudioUrl;

    // Upload image file if selected
    if (editImageFile) {
      try {
        const formData = new FormData();
        formData.append("file", editImageFile);
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();
        imageUrl = data.url;
      } catch (error) {
        toast.error("Failed to upload image");
        return;
      }
    }

    // Upload audio file if selected
    if (editAudioFile) {
      try {
        const formData = new FormData();
        formData.append("file", editAudioFile);
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();
        audioUrl = data.url;
      } catch (error) {
        toast.error("Failed to upload audio");
        return;
      }
    }

    updateTaskMutation.mutate({
      id: editingTask.id,
      title: editTitle,
      description: editDescription,
      coinReward: parseInt(editCoinReward),
      imageUrl: imageUrl || undefined,
      audioUrl: audioUrl || undefined,
      isReposting: isReposting,
      isTemporary: editIsTemporary,
      durationMinutes: editIsTemporary ? parseInt(editDurationMinutes) : undefined,
    });
  };

  const openEditDialog = (task: any) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditCoinReward(task.coinReward.toString());
    setEditImageUrl(task.imageUrl || "");
    setEditImagePreview(task.imageUrl || "");
    setEditAudioUrl(task.audioUrl || "");
    setEditAudioFileName("");
    setIsReposting(false);
    setEditIsTemporary(task.isTemporary || false);
    setEditDurationMinutes(task.durationMinutes?.toString() || "60");
    setShowEditDialog(true);
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">LOADING TASKS...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl text-primary flex items-center justify-center gap-2">
          <ListTodo className="w-8 h-8" />
          ✓ MANAGE TASKS
        </h1>
        <p className="text-muted-foreground">Create and manage tasks for your children</p>
      </div>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogTrigger asChild>
          <Button className="w-full gap-2 text-lg py-6">
            <Plus className="w-5 h-5" />
            + CREATE TASK
          </Button>
        </DialogTrigger>
          <DialogContent className="pixel-border">
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Task Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Clean your room"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the task in detail..."
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="child">Assign to Child *</Label>
                <Select value={selectedChildId} onValueChange={setSelectedChildId}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select a child" />
                  </SelectTrigger>
                  <SelectContent>
                    {children?.map((child) => (
                      <SelectItem key={child.id} value={child.id.toString()}>
                        {child.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="reward">Coin Reward *</Label>
                <Input
                  id="reward"
                  type="number"
                  min="1"
                  value={coinReward}
                  onChange={(e) => setCoinReward(e.target.value)}
                  placeholder="10"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="type">Task Type</Label>
                <Select value={taskType} onValueChange={setTaskType}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="hot">🔥 Hot (Urgent)</SelectItem>
                    <SelectItem value="bonus">⭐ Bonus</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isTemporary"
                  checked={isTemporary}
                  onChange={(e) => setIsTemporary(e.target.checked)}
                />
                <Label htmlFor="isTemporary" className="cursor-pointer">⏰ Limited Time</Label>
              </div>
              {isTemporary && (
                <div>
                  <Label htmlFor="duration">Task Duration *</Label>
                  <Select value={durationMinutes} onValueChange={setDurationMinutes}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select duration..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                      <SelectItem value="240">4 hours</SelectItem>
                      <SelectItem value="480">8 hours</SelectItem>
                      <SelectItem value="1440">24 hours</SelectItem>
                      <SelectItem value="2880">2 days</SelectItem>
                      <SelectItem value="4320">3 days</SelectItem>
                      <SelectItem value="5760">4 days</SelectItem>
                      <SelectItem value="7200">5 days</SelectItem>
                      <SelectItem value="8640">6 days</SelectItem>
                      <SelectItem value="10080">7 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isRecurring"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                />
                <Label htmlFor="isRecurring" className="cursor-pointer">🔄 Повторяющееся задание (Auto-republish after approval)</Label>
              </div>

              <div>
                <Label htmlFor="image">📸 Task Image (optional)</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setImageFile(file);
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setImagePreview(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="mt-1"
                />
                {imagePreview && (
                  <img src={imagePreview} alt="Preview" className="mt-2 max-w-full h-auto rounded" />
                )}
              </div>

              <div>
                <Label htmlFor="audio">🎵 Task Audio (optional)</Label>
                <Input
                  id="audio"
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setAudioFile(file);
                      setAudioFileName(file.name);
                    }
                  }}
                  className="mt-1"
                />
                {audioFileName && (
                  <p className="text-xs text-muted-foreground mt-2">Selected: {audioFileName}</p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowCreateDialog(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateTask}
                disabled={createTaskMutation.isPending}
              >
                {createTaskMutation.isPending ? "Creating..." : "Create Task"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      {/* Tasks List */}
      {tasks && tasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => {
            const child = children?.find((c) => c.id === task.childId);
            return (
              <Card key={task.id} className="pixel-border">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-sm">{task.title}</CardTitle>
                    <Badge variant="secondary">{task.coinReward} 🪙</Badge>
                  </div>
                  {child && (
                    <p className="text-xs text-muted-foreground mt-1">
                      For: {child.name}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  {task.description && (
                    <p className="text-xs text-muted-foreground mb-3">
                      {task.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      {task.status || "available"}
                    </Badge>
                    {task.isRecurring && (
                      <Badge variant="secondary" className="text-xs gap-1">
                        <span>🔄</span>
                        Recurring
                      </Badge>
                    )}
                    {task.isRecurring && task.completionCount > 0 && (
                      <span className="text-xs text-muted-foreground">
                        ✓ {task.completionCount}x
                      </span>
                    )}
                  </div>
                </CardContent>
                <div className="px-6 py-3 border-t border-border flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 gap-1"
                    onClick={() => openEditDialog(task)}
                  >
                    <Edit className="w-3 h-3" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="flex-1 gap-1"
                    onClick={() => {
                      if (confirm("Delete this task?")) {
                        deleteTaskMutation.mutate({ id: task.id });
                      }
                    }}
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="pixel-border text-center py-12">
          <CardContent>
            <AlertCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
            <p className="text-muted-foreground">No tasks yet. Create one to get started!</p>
          </CardContent>
        </Card>
      )}

      {/* Edit Task Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="pixel-border">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-title">Task Title</Label>
                <Input
                  id="edit-title"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="edit-reward">Coin Reward</Label>
                <Input
                  id="edit-reward"
                  type="number"
                  min="1"
                  value={editCoinReward}
                  onChange={(e) => setEditCoinReward(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="edit-image-url">📸 Task Image URL (optional)</Label>
                <Input
                  id="edit-image-url"
                  type="url"
                  value={editImageUrl}
                  onChange={(e) => {
                    setEditImageUrl(e.target.value);
                    setEditImagePreview(e.target.value);
                  }}
                  placeholder="https://example.com/image.jpg"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="edit-image-file">📸 Or Upload Image File</Label>
                <Input
                  id="edit-image-file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setEditImageFile(file);
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setEditImagePreview(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="mt-1"
                />
                {editImagePreview && (
                  <img src={editImagePreview} alt="Preview" className="mt-2 max-w-full h-auto rounded" />
                )}
              </div>

              <div>
                <Label htmlFor="edit-audio-url">🎵 Task Audio URL (optional)</Label>
                <Input
                  id="edit-audio-url"
                  type="url"
                  value={editAudioUrl}
                  onChange={(e) => setEditAudioUrl(e.target.value)}
                  placeholder="https://example.com/audio.mp3"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="edit-audio-file">🎵 Or Upload Audio File</Label>
                <Input
                  id="edit-audio-file"
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setEditAudioFile(file);
                      setEditAudioFileName(file.name);
                    }
                  }}
                  className="mt-1"
                />
                {editAudioFileName && (
                  <p className="text-xs text-muted-foreground mt-2">Selected: {editAudioFileName}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit-isTemporary"
                  checked={editIsTemporary}
                  onChange={(e) => setEditIsTemporary(e.target.checked)}
                />
                <Label htmlFor="edit-isTemporary" className="cursor-pointer">⏰ Limited Time</Label>
              </div>
              {editIsTemporary && (
                <div>
                  <Label htmlFor="edit-duration">Task Duration *</Label>
                  <Select value={editDurationMinutes} onValueChange={setEditDurationMinutes}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select duration..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                      <SelectItem value="240">4 hours</SelectItem>
                      <SelectItem value="480">8 hours</SelectItem>
                      <SelectItem value="1440">24 hours</SelectItem>
                      <SelectItem value="2880">2 days</SelectItem>
                      <SelectItem value="4320">3 days</SelectItem>
                      <SelectItem value="5760">4 days</SelectItem>
                      <SelectItem value="7200">5 days</SelectItem>
                      <SelectItem value="8640">6 days</SelectItem>
                      <SelectItem value="10080">7 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex items-center gap-2 p-3 bg-accent/20 rounded">
                <input
                  type="checkbox"
                  id="repost-checkbox"
                  checked={isReposting}
                  onChange={(e) => setIsReposting(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
                <Label htmlFor="repost-checkbox" className="cursor-pointer">
                  Repost Task (make available again in missions)
                </Label>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowEditDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditTask}
              disabled={updateTaskMutation.isPending}
              className={isReposting ? "bg-green-600 hover:bg-green-700" : ""}
            >
              {updateTaskMutation.isPending ? (isReposting ? "Reposting..." : "Updating...") : (isReposting ? "REPOST TASK" : "UPDATE TASK")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
