import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Coins, ListTodo, Clock, CheckCircle, AlertCircle, Upload, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export function TasksManagement() {
  const utils = trpc.useUtils();
  const { data: childrenList } = trpc.child.list.useQuery();
  const firstChild = childrenList?.[0];
  const { data: tasks, isLoading } = trpc.task.listByChild.useQuery(
    { childId: firstChild?.id || 0 },
    { enabled: !!firstChild?.id }
  );
  
  const [showProofDialog, setShowProofDialog] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [proofComment, setProofComment] = useState("");
  const [proofImage, setProofImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const selectMutation = trpc.task.select.useMutation({
    onSuccess: () => {
      toast.success("Task selected! Start working on it.");
      utils.task.listByChild.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const completeMutation = trpc.task.complete.useMutation({
    onSuccess: () => {
      toast.success("Task marked as completed! Waiting for parent verification.");
      utils.task.listByChild.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const uploadProofMutation = trpc.upload.taskProof.useMutation();
  
  const submitProofMutation = trpc.task.submitProof.useMutation({
    onSuccess: () => {
      toast.success("Proof submitted! Parent will review it soon.");
      setShowProofDialog(false);
      setProofComment("");
      setProofImage(null);
      setPreviewUrl("");
      setSelectedTask(null);
      utils.task.listByChild.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSelect = (taskId: number) => {
    if (!firstChild) return;
    selectMutation.mutate({ taskId, childId: firstChild.id });
  };

  const handleComplete = (taskId: number) => {
    if (!firstChild) return;
    completeMutation.mutate({ taskId, childId: firstChild.id });
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image too large (max 5MB)");
      return;
    }

    setProofImage(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreviewUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitProof = async () => {
    if (!selectedTask || !firstChild) return;

    if (proofImage) {
      try {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target?.result as string;
          const base64Data = base64.split(",")[1];

          uploadProofMutation.mutate(
            {
              filename: proofImage.name,
              base64: base64Data,
              mimeType: proofImage.type,
            },
            {
              onSuccess: (uploadResult) => {
                submitProofMutation.mutate({
                  taskId: selectedTask.id,
                  childId: firstChild.id,
                  comment: proofComment || undefined,
                });
              },
              onError: () => {
                toast.error("Failed to upload image");
              },
            }
          );
        };
        reader.readAsDataURL(proofImage);
      } catch (error) {
        toast.error("Failed to upload image");
      }
    } else {
      submitProofMutation.mutate({
        taskId: selectedTask.id,
        childId: firstChild.id,
        comment: proofComment || undefined,
      });
    }
  };

  const openProofDialog = (task: any) => {
    setSelectedTask(task);
    setShowProofDialog(true);
  };

  const availableTasks = tasks?.filter(t => t.status === "available") || [];
  const selectedTasks = tasks?.filter(t => t.status === "selected" && t.childId === firstChild?.id) || [];
  const completedTasks = tasks?.filter(t => t.status === "completed" && t.childId === firstChild?.id) || [];
  const verifiedTasks = tasks?.filter(t => t.status === "verified" && t.childId === firstChild?.id) || [];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      available: { label: "Available", variant: "default" },
      selected: { label: "In Progress", variant: "secondary" },
      completed: { label: "Completed", variant: "outline" },
      verified: { label: "Verified", variant: "default" },
      failed: { label: "Failed", variant: "destructive" },
    };
    const config = variants[status] || variants.available;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    return type === "mandatory" ? (
      <Badge variant="destructive" className="text-xs">Mandatory</Badge>
    ) : (
      <Badge variant="outline" className="text-xs">Parent Task</Badge>
    );
  };

  const TaskCard = ({ task, showActions }: { task: any; showActions?: boolean }) => (
    <Card key={task.id} className="pixel-border card-hover bg-card/50">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-primary text-sm">{task.title}</CardTitle>
          {getTypeBadge(task.type)}
        </div>
        <div className="flex items-center gap-2 mt-2">
          {getStatusBadge(task.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {task.description && (
          <p className="text-xs text-muted-foreground">{task.description}</p>
        )}
        <div className="flex items-center justify-between pt-2 border-t-2 border-border">
          <span className="text-xs text-muted-foreground">REWARD:</span>
          <div className="flex items-center gap-1 coin-display">
            <Coins className="w-4 h-4" />
            {task.coinReward}
          </div>
        </div>
        {task.deadline && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            Deadline: {format(new Date(task.deadline), "PPp")}
          </div>
        )}
      </CardContent>
      {showActions && (
        <CardFooter>
          {task.status === "available" && (
            <Button
              variant="default"
              className="w-full"
              onClick={() => handleSelect(task.id)}
              disabled={selectMutation.isPending || !firstChild}
            >
              Select Task
            </Button>
          )}
          {task.status === "selected" && (
            <Button
              variant="default"
              className="w-full"
              onClick={() => handleComplete(task.id)}
              disabled={completeMutation.isPending || !firstChild}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Mark Complete
            </Button>
          )}
          {task.status === "completed" && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => openProofDialog(task)}
              disabled={submitProofMutation.isPending}
            >
              <Upload className="w-4 h-4 mr-2" />
              Submit Proof
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">LOADING TASKS...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl text-primary">
          <ListTodo className="inline w-8 h-8 mr-2" />
          MISSIONS
        </h1>
        <p className="text-muted-foreground">
          Complete tasks to earn coins and unlock rewards!
        </p>
      </div>

      {/* Available Tasks */}
      <section className="space-y-4">
        <h2 className="text-xl text-secondary flex items-center gap-2">
          <ListTodo className="w-5 h-5" />
          Available Tasks ({availableTasks.length})
        </h2>
        {availableTasks.length === 0 ? (
          <Card className="pixel-border text-center py-8">
            <CardContent>
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground">No available tasks right now.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableTasks.map(task => (
              <TaskCard key={task.id} task={task} showActions />
            ))}
          </div>
        )}
      </section>

      {/* In Progress Tasks */}
      {selectedTasks.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl text-accent flex items-center gap-2">
            <Clock className="w-5 h-5" />
            In Progress ({selectedTasks.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedTasks.map(task => (
              <TaskCard key={task.id} task={task} showActions />
            ))}
          </div>
        </section>
      )}

      {/* Completed Tasks (Waiting Verification) */}
      {completedTasks.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl text-[oklch(0.75_0.20_60)] flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Waiting Verification ({completedTasks.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedTasks.map(task => (
              <TaskCard key={task.id} task={task} showActions />
            ))}
          </div>
        </section>
      )}

      {/* Verified Tasks */}
      {verifiedTasks.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl text-primary flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Verified ({verifiedTasks.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {verifiedTasks.map(task => (
              <TaskCard key={task.id} task={task} showActions={false} />
            ))}
          </div>
        </section>
      )}

      {/* Proof Submission Dialog */}
      <Dialog open={showProofDialog} onOpenChange={setShowProofDialog}>
        <DialogContent className="pixel-border bg-card max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Submit Proof for: {selectedTask?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Comment (optional)</label>
              <textarea
                value={proofComment}
                onChange={(e) => setProofComment(e.target.value)}
                placeholder="Add a comment about your task completion..."
                className="w-full mt-2 p-2 border rounded bg-background text-foreground"
                rows={3}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Upload Proof Image (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="w-full mt-2"
              />
              {previewUrl && (
                <img src={previewUrl} alt="Preview" className="mt-2 max-w-full h-auto rounded" />
              )}
            </div>

            <div className="flex gap-2">
              <Button
                variant="default"
                onClick={handleSubmitProof}
                disabled={submitProofMutation.isPending}
                className="flex-1"
              >
                <Upload className="w-4 h-4 mr-2" />
                Submit Proof
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowProofDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
