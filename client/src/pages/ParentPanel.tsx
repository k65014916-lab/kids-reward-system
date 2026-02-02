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
import Layout from "@/components/Layout";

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
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">⚙️ COMMAND CENTER</h1>
          <p className="text-muted-foreground">Manage rewards, tasks, and your child's progress</p>
        </div>

        <Tabs defaultValue="rewards" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="rewards">REWARDS</TabsTrigger>
            <TabsTrigger value="tasks">TASKS</TabsTrigger>
            <TabsTrigger value="verify">VERIFY</TabsTrigger>
            <TabsTrigger value="coins">COINS</TabsTrigger>
            <TabsTrigger value="settings">SETTINGS</TabsTrigger>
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
  const utils = trpc.useUtils();
  const { data: rewards } = trpc.reward.list.useQuery();

  const deleteRewardMutation = trpc.reward.delete.useMutation({
    onSuccess: () => {
      toast.success("Reward deleted!");
      utils.reward.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl text-primary">MANAGE REWARDS</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="pixel-button">
              <Plus className="w-4 h-4 mr-2" />
              ADD REWARD
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Reward</DialogTitle>
            </DialogHeader>
            <RewardForm onSuccess={() => utils.reward.list.invalidate()} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards?.map((reward) => (
          <Card key={reward.id} className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm">{reward.title}</CardTitle>
              <Badge variant="outline">{reward.isAvailable ? "Available" : "Unavailable"}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {reward.imageUrl && (
                <img
                  src={reward.imageUrl}
                  alt={reward.title}
                  className="w-full h-32 object-cover rounded border border-border"
                />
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
                onClick={() => deleteRewardMutation.mutate({ id: reward.id })}
                disabled={deleteRewardMutation.isPending}
              >
                <Trash2 className="w-3 h-3 mr-1" />
                DELETE
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Tasks Management Component
function TasksManagement() {
  const utils = trpc.useUtils();
  const { data: tasks } = trpc.task.list.useQuery();

  const deleteTaskMutation = trpc.task.delete.useMutation({
    onSuccess: () => {
      toast.success("Task deleted!");
      utils.task.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl text-primary">MANAGE TASKS</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="pixel-button">
              <Plus className="w-4 h-4 mr-2" />
              ADD TASK
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
            </DialogHeader>
            <TaskForm onSuccess={() => utils.task.list.invalidate()} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tasks?.map((task) => (
          <Card key={task.id} className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm">{task.title}</CardTitle>
              <Badge variant="outline">{task.status}</Badge>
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
                onClick={() => deleteTaskMutation.mutate({ id: task.id })}
                disabled={deleteTaskMutation.isPending}
              >
                <Trash2 className="w-3 h-3 mr-1" />
                DELETE
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Task Form Component
function TaskForm({ onSuccess }: { onSuccess: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coinReward, setCoinReward] = useState("10");

  const createTaskMutation = trpc.task.create.useMutation({
    onSuccess: () => {
      toast.success("Task created!");
      setTitle("");
      setDescription("");
      setCoinReward("10");
      onSuccess();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      <div>
        <Label>Task Title</Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task title"
        />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter task description"
        />
      </div>
      <div>
        <Label>Coin Reward</Label>
        <Input
          type="number"
          value={coinReward}
          onChange={(e) => setCoinReward(e.target.value)}
          placeholder="Enter coin reward"
        />
      </div>
      <Button
        onClick={() =>
          createTaskMutation.mutate({
            title,
            description,
            coinReward: parseInt(coinReward),
            type: 'parent_created',
          })
        }
        disabled={createTaskMutation.isPending || !title}
      >
        Create Task
      </Button>
    </div>
  );
}

// Task Verification Component - COMPLETELY REWRITTEN
function TaskVerification() {
  const utils = trpc.useUtils();
  const { data: tasksWithProofs } = trpc.task.listPendingProofs.useQuery();
  const { data: allTasks } = trpc.task.list.useQuery();
  const [verifyingTaskId, setVerifyingTaskId] = useState<number | null>(null);

  // Combine tasks with pending proofs and completed tasks
  const completedTasks = [
    ...(tasksWithProofs || []),
    ...(allTasks?.filter(t => t.status === "completed" && !tasksWithProofs?.some(tp => tp.id === t.id)) || [])
  ];

  const verifyMutation = trpc.task.verify.useMutation({
    onSuccess: () => {
      toast.success("Task verified!");
      setVerifyingTaskId(null);
      utils.task.list.invalidate();
      utils.task.listPendingProofs.invalidate();
      utils.child.list.invalidate();
      utils.transaction.listByChild.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
      setVerifyingTaskId(null);
    },
  });

  const onApprove = (taskId: number) => {
    setVerifyingTaskId(taskId);
    verifyMutation.mutate({ taskId, approved: true });
  };

  const onReject = (taskId: number) => {
    setVerifyingTaskId(taskId);
    verifyMutation.mutate({ taskId, approved: false });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">VERIFY COMPLETED TASKS</h2>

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
            <TaskVerificationCard
              key={task.id}
              task={task}
              onApprove={onApprove}
              onReject={onReject}
              isVerifying={verifyingTaskId === task.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Task Verification Card Component - USING NATIVE BUTTONS
function TaskVerificationCard({
  task,
  onApprove,
  onReject,
  isVerifying,
}: {
  task: any;
  onApprove: (taskId: number) => void;
  onReject: (taskId: number) => void;
  isVerifying: boolean;
}) {
  const handleApprove = () => {
    console.log('Approve clicked for task', task.id);
    onApprove(task.id);
  };

  const handleReject = () => {
    console.log('Reject clicked for task', task.id);
    onReject(task.id);
  };

  return (
    <Card className="pixel-border bg-card/50">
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
          <button
            type="button"
            className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded border-2 border-green-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleApprove}
            disabled={isVerifying}
          >
            <Check className="w-3 h-3 mr-1 inline" />
            APPROVE
          </button>
          <button
            type="button"
            className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded border-2 border-red-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleReject}
            disabled={isVerifying}
          >
            <X className="w-3 h-3 mr-1 inline" />
            REJECT
          </button>
        </div>
      </CardContent>
    </Card>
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
        <p className="text-xs font-semibold text-accent">📸 PROOF SUBMITTED: {isExpanded ? '▼' : '▶'}</p>
      </button>
      {isExpanded && (
        <div className="mt-2 space-y-2">
          {latestProof.photoUrl && (
            <img
              src={latestProof.photoUrl}
              alt="Task proof"
              className="w-full h-32 object-cover rounded border border-border"
            />
          )}
          {latestProof.comment && (
            <p className="text-xs text-muted-foreground italic">"{latestProof.comment}"</p>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="w-full px-2 py-1 text-xs bg-accent text-accent-foreground hover:bg-accent/80 rounded flex items-center justify-center gap-1"
          >
            <Download className="w-3 h-3" />
            Download Photo
          </button>
        </div>
      )}
    </div>
  );
}

// Coin Management Component
function CoinManagement() {
  const utils = trpc.useUtils();
  const { data: children } = trpc.child.list.useQuery();
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const addCoinsMutation = trpc.transaction.manual.useMutation({
    onSuccess: () => {
      toast.success("Coins added!");
      setAmount("");
      setDescription("");
      utils.child.list.invalidate();
      utils.transaction.listByChild.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">MANAGE COINS</h2>
      <Card className="pixel-border">
        <CardContent className="space-y-4 pt-6">
          <div>
            <Label>Select Child</Label>
            <Select value={selectedChildId?.toString() || ""} onValueChange={(v) => setSelectedChildId(parseInt(v))}>
              <SelectTrigger>
                <SelectValue placeholder="Select a child" />
              </SelectTrigger>
              <SelectContent>
                {children?.map((child) => (
                  <SelectItem key={child.id} value={child.id.toString()}>
                    {child.name} ({child.coinBalance} coins)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Amount</Label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
            />
          </div>
          <div>
            <Label>Description</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter description"
            />
          </div>
          <Button
            onClick={() =>
              selectedChildId &&
              addCoinsMutation.mutate({
                childId: selectedChildId,
                amount: parseInt(amount),
                description,
              })
            }
            disabled={!selectedChildId || !amount || addCoinsMutation.isPending}
          >
            Add Coins
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// Settings Management Component
function SettingsManagement() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">SETTINGS</h2>
      <Card className="pixel-border">
        <CardContent className="pt-6">
          <p className="text-muted-foreground">Settings coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
