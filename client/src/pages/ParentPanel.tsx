import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Gift, ListTodo, Coins, Plus, Trash2, Edit, Check, X, DollarSign, Download } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { RewardForm } from "@/components/RewardForm";
import { useAuth } from "@/_core/hooks/useAuth";

export default function ParentPanel() {
  const { user } = useAuth();
  const utils = trpc.useUtils();

  // Redirect if not admin
  if (user?.role !== "admin") {
    return (
      <Layout>
        <Card className="pixel-border text-center py-12">
          <CardContent>
            <Settings className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-destructive">Access Denied</p>
            <p className="text-sm text-muted-foreground mt-2">
              Only parents can access this panel.
            </p>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl text-accent">
            <Settings className="inline w-8 h-8 mr-2" />
            COMMAND CENTER
          </h1>
          <p className="text-muted-foreground">
            Manage rewards, tasks, and your child's progress
          </p>
        </div>

        <Tabs defaultValue="rewards" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 pixel-border">
            <TabsTrigger value="rewards">Rewards</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="verify">Verify</TabsTrigger>
            <TabsTrigger value="coins">Coins</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="rewards">
            <RewardsManagement />
          </TabsContent>

          <TabsContent value="tasks">
            <TasksManagement />
          </TabsContent>

          <TabsContent value="verify">
            <TaskVerification />
          </TabsContent>

          <TabsContent value="coins">
            <CoinManagement />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsManagement />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

// Rewards Management Component
function RewardsManagement() {
  const { data: rewards } = trpc.reward.list.useQuery();
  const [showForm, setShowForm] = useState(false);

  const deleteMutation = trpc.reward.delete.useMutation({
    onSuccess: () => {
      toast.success("Reward deleted successfully!");
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl text-primary">Manage Rewards</h2>
        <Button variant="default" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" />
          {showForm ? "Cancel" : "Add Reward"}
        </Button>
      </div>

      {showForm && (
        <RewardForm
          onSuccess={() => setShowForm(false)}
          onCancel={() => setShowForm(false)}
        />
      )}

      {!showForm && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rewards?.map((reward) => (
            <Card key={reward.id} className="pixel-border bg-card/50">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-sm">{reward.title}</CardTitle>
                  <Badge variant={reward.isAvailable ? "default" : "outline"}>
                    {reward.isAvailable ? "Available" : "Hidden"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {reward.imageUrl && (
                  <div className="aspect-video bg-muted rounded overflow-hidden border-2 border-border">
                    <img
                      src={reward.imageUrl}
                      alt={reward.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {reward.description && (
                  <p className="text-xs text-muted-foreground">{reward.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs">Price:</span>
                  <div className="coin-display flex items-center gap-1">
                    <Coins className="w-4 h-4" />
                    {reward.coinPrice}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    disabled
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      if (confirm("Delete this reward?")) {
                        deleteMutation.mutate({ id: reward.id });
                      }
                    }}
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Tasks Management Component
function TasksManagement() {
  const utils = trpc.useUtils();
  const { data: tasks } = trpc.task.list.useQuery();
  const [dialogOpen, setDialogOpen] = useState(false);

  const createMutation = trpc.task.create.useMutation({
    onSuccess: () => {
      toast.success("Task created successfully!");
      utils.task.list.invalidate();
      setDialogOpen(false);
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteMutation = trpc.task.delete.useMutation({
    onSuccess: () => {
      toast.success("Task deleted successfully!");
      utils.task.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const quickMandatoryTasks = [
    { title: "Study", description: "Complete daily studies and homework", coinReward: 50, type: "mandatory" as const },
    { title: "Wake Up On Time", description: "Wake up before 7 AM", coinReward: 30, type: "mandatory" as const },
    { title: "Bedtime", description: "Go to bed on time (before 10 PM)", coinReward: 30, type: "mandatory" as const },
    { title: "No Cursing", description: "Avoid using inappropriate language", coinReward: 40, type: "mandatory" as const },
    { title: "Healthy Eating", description: "Eat all meals without complaints", coinReward: 25, type: "mandatory" as const },
    { title: "Exercise", description: "Do 30 minutes of physical activity", coinReward: 35, type: "mandatory" as const },
  ];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const deadlineStr = formData.get("deadline") as string;
    
    createMutation.mutate({
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      coinReward: parseInt(formData.get("coinReward") as string),
      type: formData.get("type") as "mandatory" | "parent_created",
      deadline: deadlineStr ? new Date(deadlineStr) : undefined,
    });
  };

  const handleQuickTaskAdd = (task: typeof quickMandatoryTasks[0]) => {
    createMutation.mutate({
      title: task.title,
      description: task.description,
      coinReward: task.coinReward,
      type: task.type,
      deadline: undefined,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl text-primary">Manage Tasks</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="default">
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent className="pixel-border bg-card max-h-[85vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Add New Task</DialogTitle>
                <DialogDescription>Create a new task for your child.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="task-title">Title</Label>
                  <Input id="task-title" name="title" required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="task-description">Description</Label>
                  <Textarea id="task-description" name="description" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="task-coinReward">Coin Reward</Label>
                  <Input id="task-coinReward" name="coinReward" type="number" min="1" required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="task-type">Type</Label>
                  <Select name="type" defaultValue="parent_created">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mandatory">Mandatory</SelectItem>
                      <SelectItem value="parent_created">Parent Created</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="task-deadline">Deadline (optional)</Label>
                  <Input id="task-deadline" name="deadline" type="datetime-local" className="mt-1" />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : "Create Task"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card/30 border-2 border-accent/50 rounded-lg p-4 space-y-3">
        <p className="text-sm text-primary font-bold">⚡ QUICK ADD MANDATORY TASKS:</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {quickMandatoryTasks.map((task) => (
            <Button
              key={task.title}
              variant="outline"
              size="sm"
              onClick={() => handleQuickTaskAdd(task)}
              disabled={createMutation.isPending}
              className="text-xs h-auto py-2 px-2 text-center"
            >
              {task.title}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tasks?.map((task) => (
          <Card key={task.id} className="pixel-border bg-card/50">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-sm">{task.title}</CardTitle>
                <Badge variant={task.type === "mandatory" ? "destructive" : "outline"}>
                  {task.type === "mandatory" ? "Mandatory" : "Parent"}
                </Badge>
              </div>
              <Badge variant="secondary" className="mt-2 w-fit">{task.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {task.description && (
                <p className="text-xs text-muted-foreground">{task.description}</p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs">Reward:</span>
                <div className="coin-display flex items-center gap-1">
                  <Coins className="w-4 h-4" />
                  {task.coinReward}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  disabled
                >
                  <Edit className="w-3 h-3 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    if (confirm("Delete this task?")) {
                      deleteMutation.mutate({ id: task.id });
                    }
                  }}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Task Verification Component
function TaskVerification() {
  const utils = trpc.useUtils();
  const { data: tasksWithProofs } = trpc.task.listPendingProofs.useQuery();
  const { data: allTasks } = trpc.task.list.useQuery();
  
  // Combine tasks with pending proofs and completed tasks
  const pendingTasks = [
    ...(tasksWithProofs || []),
    ...(allTasks?.filter(t => t.status === "completed" && !tasksWithProofs?.some(tp => tp.id === t.id)) || [])
  ];
  const completedTasks = pendingTasks || [];

  const verifyMutation = trpc.task.verify.useMutation({
    onSuccess: () => {
      toast.success("Task verified!");
      utils.task.list.invalidate();
      utils.task.listPendingProofs.invalidate();
      utils.child.list.invalidate();
      utils.transaction.listByChild.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleVerify = (taskId: number, approved: boolean) => {
    verifyMutation.mutate({ taskId, approved });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">Verify Completed Tasks</h2>
      
      {completedTasks.length === 0 ? (
        <Card className="pixel-border text-center py-12">
          <CardContent>
            <Check className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No tasks waiting for verification.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {completedTasks.map((task) => (
            <Card key={task.id} className="pixel-border bg-card/50">
              <CardHeader>
                <CardTitle className="text-sm">{task.title}</CardTitle>
                <Badge variant="outline">Completed</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                {task.description && (
                  <p className="text-xs text-muted-foreground">{task.description}</p>
                )}
                <TaskProofDisplay taskId={task.id} />
                <div className="flex items-center justify-between">
                  <span className="text-xs">Reward:</span>
                  <div className="coin-display flex items-center gap-1">
                    <Coins className="w-4 h-4" />
                    {task.coinReward}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="default"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleVerify(task.id, true)}
                    disabled={verifyMutation.isPending}
                  >
                    <Check className="w-3 h-3 mr-1" />
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleVerify(task.id, false)}
                    disabled={verifyMutation.isPending}
                  >
                    <X className="w-3 h-3 mr-1" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Task Proof Display Component
function TaskProofDisplay({ taskId }: { taskId: number }) {
  const { data: proofs } = trpc.taskProof.getByTask.useQuery({ taskId });
  const [isExpanded, setIsExpanded] = useState(false);
  
  if (!proofs || proofs.length === 0) return null;
  
  const latestProof = proofs[0];
  
  const handleDownload = async () => {
    if (!latestProof.photoUrl) return;
    try {
      const response = await fetch(latestProof.photoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `proof-${taskId}-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };
  
  return (
    <div className="border-l-4 border-accent/50 pl-3 py-2 bg-accent/5 rounded">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full text-left flex items-center justify-between hover:opacity-80 transition-opacity"
      >
        <p className="text-xs font-semibold text-accent">📸 Proof Submitted:</p>
        <span className="text-xs text-accent">{isExpanded ? '▼' : '▶'}</span>
      </button>
      
      {isExpanded && (
        <div className="mt-3 space-y-2">
          {latestProof.photoUrl && (
            <div className="mb-2 rounded overflow-hidden border border-border">
              <img
                src={latestProof.photoUrl}
                alt="Task proof"
                className="w-full h-auto object-cover"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full mt-2"
                onClick={handleDownload}
              >
                <Download className="w-3 h-3 mr-1" />
                Download Photo
              </Button>
            </div>
          )}
          {latestProof.comment && (
            <div className="bg-card/50 p-2 rounded border border-border">
              <p className="text-xs font-semibold text-accent mb-1">Comment:</p>
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{latestProof.comment}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Coin Management Component
function CoinManagement() {
  const utils = trpc.useUtils();
  const { data: childrenList } = trpc.child.list.useQuery();
  const firstChild = childrenList?.[0];
  const adjustCoinsMutation = trpc.transaction.manual.useMutation({
    onSuccess: () => {
      toast.success("Coins adjusted successfully!");
      utils.child.list.invalidate();
      utils.transaction.listByChild.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleAdjustCoins = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const amount = parseInt(formData.get("amount") as string);
    const reason = formData.get("reason") as string;

    if (!firstChild) {
      toast.error("No child found");
      return;
    }

    adjustCoinsMutation.mutate({
      childId: firstChild.id,
      amount,
      description: reason,
    });

    e.currentTarget.reset();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">Manage Coins</h2>
      
      {firstChild && (
        <>
          <Card className="pixel-border bg-card/50">
            <CardHeader>
              <CardTitle className="text-sm">{firstChild.name}'s Coins</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="coin-display text-4xl mb-4">
                  <Coins className="w-12 h-12 inline mr-2" />
                  {firstChild.coinBalance}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="pixel-border bg-card/50">
            <CardHeader>
              <CardTitle className="text-sm">Adjust Coins</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdjustCoins} className="space-y-4">
                <div>
                  <Label htmlFor="amount">Amount</Label>
                  <Input id="amount" name="amount" type="number" required className="mt-1" placeholder="50" />
                </div>
                <div>
                  <Label htmlFor="reason">Reason</Label>
                  <Textarea id="reason" name="reason" className="mt-1" placeholder="Bonus for good behavior..." />
                </div>
                <Button type="submit" disabled={adjustCoinsMutation.isPending} className="w-full">
                  {adjustCoinsMutation.isPending ? "Adjusting..." : "Adjust Coins"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

// Settings Management Component
function SettingsManagement() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">Settings</h2>
      <Card className="pixel-border bg-card/50">
        <CardContent className="pt-6">
          <p className="text-muted-foreground text-sm">Settings coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}

// Layout Component
function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {children}
      </div>
    </div>
  );
}
