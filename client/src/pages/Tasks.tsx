import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Coins, ListTodo, Clock, CheckCircle, AlertCircle, Upload, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import Layout from "@/components/Layout";
import { TaskCompletionEffect } from "@/components/TaskCompletionEffect";
import { TaskTimer } from "@/components/TaskTimer";

export default function Tasks() {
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
  const [showCompletionEffect, setShowCompletionEffect] = useState(false);
  const [effectSound, setEffectSound] = useState<string | undefined>(undefined);
  const [newTaskIds, setNewTaskIds] = useState<Set<number>>(new Set());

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
  
  const markAsViewedMutation = trpc.task.markAsViewed.useMutation({
    onSuccess: () => {
      // Invalidate unviewed count to refresh red dot
      utils.task.getUnviewedCount.invalidate();
    },
  });

  const checkExpiredMutation = trpc.task.checkExpiredTasks.useMutation({
    onSuccess: (result) => {
      if (result.expiredCount > 0) {
        utils.task.listByChild.invalidate();
      }
    },
  });

  // Check for expired tasks on component mount and periodically
  useEffect(() => {
    checkExpiredMutation.mutate();
    const interval = setInterval(() => {
      checkExpiredMutation.mutate();
    }, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);
  
  const submitProofMutation = trpc.task.submitProof.useMutation({
    onSuccess: () => {
      toast.success("Proof submitted! Parent will review it soon.");
      setShowCompletionEffect(true);
      if (selectedTask?.customSoundUrl) {
        setEffectSound(selectedTask.customSoundUrl);
      }
      setTimeout(() => {
        setShowProofDialog(false);
        setProofComment("");
        setProofImage(null);
        setPreviewUrl("");
        setSelectedTask(null);
        setShowCompletionEffect(false);
        setEffectSound(undefined);
      }, 500);
      utils.task.listByChild.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSelect = (taskId: number) => {
    if (!firstChild) return;
    selectMutation.mutate({ taskId, childId: firstChild.id });
    // Mark as viewed
    markAsViewedMutation.mutate({ taskId });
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
    <Card key={task.id} className={`pixel-border card-hover bg-card/50 relative ${ task.isHot ? 'border-orange-500/50 shadow-lg shadow-orange-500/20' : ''}`}>
      {newTaskIds.has(task.id) && (
        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-bold z-10">
          NEW
        </div>
      )}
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
        {task.imageUrl && (
          <img src={task.imageUrl} alt={task.title} className="w-full h-40 object-cover rounded border border-border" />
        )}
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
        {task.isTemporary && task.expiresAt && (
          <TaskTimer expiresAt={task.expiresAt} />
        )}
        {task.isHot && (
          <div className="flex items-center justify-end pt-2 border-t-2 border-orange-500/30">
            <span className="text-2xl">🔥</span>
          </div>
        )}
        {task.isRecurring && task.completionCount > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border">
            <span className="text-green-500">🔄</span>
            <span>Completed {task.completionCount} {task.completionCount === 1 ? 'time' : 'times'}</span>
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
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">LOADING TASKS...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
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
              {verifiedTasks.slice(0, 6).map(task => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Proof Submission Dialog */}
      <Dialog open={showProofDialog} onOpenChange={setShowProofDialog}>
        <DialogContent className="pixel-border bg-card max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-primary">Submit Task Proof</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedTask && (
              <div className="p-3 bg-card border-2 border-border rounded">
                <p className="font-bold text-sm text-primary">{selectedTask.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{selectedTask.description}</p>
              </div>
            )}

            {/* Image Upload */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-primary">
                <Upload className="w-4 h-4 inline mr-2" />
                Upload Photo (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="w-full text-xs"
              />
              {previewUrl && (
                <img src={previewUrl} alt="Preview" className="w-full h-32 object-cover border-2 border-border rounded" />
              )}
            </div>

            {/* Comment */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-primary">
                <MessageSquare className="w-4 h-4 inline mr-2" />
                Comment (Optional)
              </label>
              <textarea
                value={proofComment}
                onChange={(e) => setProofComment(e.target.value)}
                placeholder="Describe what you did..."
                className="w-full p-2 text-xs bg-background border-2 border-border rounded pixel-border"
                rows={3}
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowProofDialog(false)}
              >
                Cancel
              </Button>
              <Button
                variant="default"
                className="flex-1"
                onClick={handleSubmitProof}
                disabled={submitProofMutation.isPending}
              >
                {submitProofMutation.isPending ? "Submitting..." : "Submit Proof"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Task Completion Effect */}
      {showCompletionEffect && (
        <TaskCompletionEffect customSoundUrl={effectSound} />
      )}
    </Layout>
  );
}
