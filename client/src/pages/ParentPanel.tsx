import Layout from "@/components/Layout";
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
import { Settings, Gift, ListTodo, Coins, Plus, Trash2, Edit, Check, X, DollarSign } from "lucide-react";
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
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    if (confirm("Delete this reward?")) {
                      deleteMutation.mutate({ id: reward.id });
                    }
                  }}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Delete
                </Button>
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
              <Button
                variant="destructive"
                size="sm"
                className="w-full"
                onClick={() => {
                  if (confirm("Delete this task?")) {
                    deleteMutation.mutate({ id: task.id });
                  }
                }}
              >
                <Trash2 className="w-3 h-3 mr-1" />
                Delete
              </Button>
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
  
  if (!proofs || proofs.length === 0) return null;
  
  const latestProof = proofs[0];
  
  return (
    <div className="border-l-4 border-accent/50 pl-3 py-2 bg-accent/5 rounded">
      <p className="text-xs font-semibold text-accent mb-2">📸 Proof Submitted:</p>
      {latestProof.photoUrl && (
        <div className="mb-2 rounded overflow-hidden border border-border">
          <img
            src={latestProof.photoUrl}
            alt="Task proof"
            className="w-full h-auto max-h-32 object-cover"
          />
        </div>
      )}
      {latestProof.comment && (
        <p className="text-xs text-muted-foreground italic">Comment: {latestProof.comment}</p>
      )}
    </div>
  );
}

// Coin Management Component
function CoinManagement() {
  const utils = trpc.useUtils();
  const { data: childrenList } = trpc.child.list.useQuery();
  const firstChild = childrenList?.[0];
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const manualMutation = trpc.transaction.manual.useMutation({
    onSuccess: () => {
      toast.success("Transaction completed!");
      utils.child.list.invalidate();
      utils.transaction.listByChild.invalidate();
      setAmount("");
      setDescription("");
    },
    onError: (error) => toast.error(error.message),
  });

  const handleTransaction = (isCredit: boolean) => {
    if (!firstChild || !amount || !description) return;
    const value = parseInt(amount) * (isCredit ? 1 : -1);
    manualMutation.mutate({
      childId: firstChild.id,
      amount: value,
      description,
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl text-primary">Manual Coin Adjustment</h2>
      
      {firstChild && (
        <Card className="pixel-border-primary bg-primary/10">
          <CardHeader>
            <CardTitle className="text-primary">Current Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="coin-display text-4xl">{firstChild.coinBalance} COINS</div>
          </CardContent>
        </Card>
      )}

      <Card className="pixel-border bg-card/50">
        <CardHeader>
          <CardTitle>Add or Deduct Coins</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="coin-amount">Amount</Label>
            <Input
              id="coin-amount"
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter coin amount"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="coin-description">Reason</Label>
            <Textarea
              id="coin-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why are you adjusting the balance?"
              className="mt-1"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="default"
              className="flex-1"
              onClick={() => handleTransaction(true)}
              disabled={!amount || !description || manualMutation.isPending}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Coins
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => handleTransaction(false)}
              disabled={!amount || !description || manualMutation.isPending}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Deduct Coins
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Settings Management Component
function SettingsManagement() {
  const utils = trpc.useUtils();
  const { data: exchangeRate } = trpc.settings.getExchangeRate.useQuery();
  const [rate, setRate] = useState("");

  const setRateMutation = trpc.settings.setExchangeRate.useMutation({
    onSuccess: () => {
      toast.success("Exchange rate updated!");
      utils.settings.getExchangeRate.invalidate();
      setRate("");
    },
    onError: (error) => toast.error(error.message),
  });

  const handleSetRate = () => {
    if (!rate) return;
    setRateMutation.mutate({ rate: parseFloat(rate) });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl text-primary">System Settings</h2>
      
      <Card className="pixel-border bg-card/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Currency Exchange Rate
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 pixel-border-primary bg-primary/10">
            <p className="text-sm text-muted-foreground mb-2">Current Rate:</p>
            <p className="text-2xl font-bold text-primary">
              1 EURO = {exchangeRate || 10} COINS
            </p>
          </div>
          <div>
            <Label htmlFor="exchange-rate">New Exchange Rate</Label>
            <Input
              id="exchange-rate"
              type="number"
              min="1"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              placeholder="Enter coins per euro"
              className="mt-1"
            />
          </div>
          <Button
            variant="default"
            className="w-full"
            onClick={handleSetRate}
            disabled={!rate || setRateMutation.isPending}
          >
            Update Exchange Rate
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
