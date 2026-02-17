import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Plus, Trash2, Edit, Check, X, Gift, ListTodo, User, AlertCircle, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import Layout from "@/components/Layout";

export default function ChildPanel() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const [activeTab, setActiveTab] = useState("dashboard");

  // Redirect if not a child
  if (user?.status !== "child") {
    return (
      <Layout>
        <Card className="pixel-border text-center py-12">
          <CardContent>
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-destructive">Access Denied</p>
            <p className="text-sm text-muted-foreground mt-2">
              Only children can access this panel.
            </p>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col h-screen overflow-hidden" style={{ height: '100vh' }}>
        {/* Mobile Dropdown Menu */}
        <div className="md:hidden flex-shrink-0 bg-background border-b border-border p-3">
          <Select value={activeTab} onValueChange={setActiveTab}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select section" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dashboard">📊 DASHBOARD</SelectItem>
              <SelectItem value="mytasks">✓ MY TASKS</SelectItem>
              <SelectItem value="myrewards">🎁 MY REWARDS</SelectItem>
              <SelectItem value="verify">✔️ VERIFY</SelectItem>
              <SelectItem value="penalties">⚠️ ШТРАФЫ</SelectItem>
              <SelectItem value="profile">👤 PROFILE</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Desktop Tabs - Sticky */}
        <div className="hidden md:flex flex-shrink-0 sticky top-0 z-50 bg-background border-b border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="dashboard" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">DASHBOARD</TabsTrigger>
              <TabsTrigger value="mytasks" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">MY TASKS</TabsTrigger>
              <TabsTrigger value="myrewards" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">MY REWARDS</TabsTrigger>
              <TabsTrigger value="verify" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">VERIFY</TabsTrigger>
              <TabsTrigger value="penalties" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">ШТРАФЫ</TabsTrigger>
              <TabsTrigger value="profile" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">PROFILE</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto">
          <div className="space-y-6 p-4 md:p-8">
            {activeTab === "dashboard" && <ChildDashboard />}
            {activeTab === "mytasks" && <MyTasksManagement />}
            {activeTab === "myrewards" && <MyRewardsManagement />}
            {activeTab === "verify" && <ChildVerification />}
            {activeTab === "penalties" && <ChildPenalties />}
            {activeTab === "profile" && <ChildProfile />}
          </div>
        </div>
      </div>
    </Layout>
  );
}

// Child Dashboard Component
function ChildDashboard() {
  const { data: child } = trpc.child.getProfile.useQuery();

  if (!child) {
    return (
      <Card className="pixel-border text-center py-12">
        <CardContent>
          <p className="text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">📊 MY DASHBOARD</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
        <Card className="pixel-border">
          <CardContent className="pt-6 text-center">
            <p className="text-xs text-muted-foreground mb-2">COINS</p>
            <p className="text-2xl font-bold text-yellow-500">{child.coinBalance || 0}</p>
          </CardContent>
        </Card>
        
        <Card className="pixel-border">
          <CardContent className="pt-6 text-center">
            <p className="text-xs text-muted-foreground mb-2">RATING</p>
            <p className="text-2xl font-bold text-green-500">{child.rating || 0}</p>
          </CardContent>
        </Card>
        
        <Card className="pixel-border">
          <CardContent className="pt-6 text-center">
            <p className="text-xs text-muted-foreground mb-2">RANK</p>
            <p className="text-lg font-bold text-blue-500">Level {child.rank || 1}</p>
          </CardContent>
        </Card>
        
        <Card className="pixel-border">
          <CardContent className="pt-6 text-center">
            <p className="text-xs text-muted-foreground mb-2">TASKS</p>
            <p className="text-2xl font-bold text-purple-500">0</p>
          </CardContent>
        </Card>
      </div>

      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-sm">👤 MY INFO</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Name:</span>
            <span className="text-sm font-semibold">{child.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Parent ID:</span>
            <Badge variant="outline">#{child.parentId}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// My Tasks Management Component
function MyTasksManagement() {
  const { data: myTasks } = trpc.task.list.useQuery();
  const utils = trpc.useUtils();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);

  const deleteTaskMutation = trpc.task.delete.useMutation({
    onSuccess: () => {
      toast.success("Task deleted!");
      utils.task.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const createTaskMutation = trpc.task.create.useMutation({
    onSuccess: () => {
      toast.success("Task created!");
      utils.task.list.invalidate();
      setIsDialogOpen(false);
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg md:text-xl text-primary">✓ MY TASKS</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="pixel-button text-xs md:text-sm px-2 md:px-4 py-1 md:py-2 h-auto">
              <Plus className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">CREATE TASK</span>
              <span className="md:hidden">+</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
              <DialogDescription>Create a task for yourself to complete</DialogDescription>
            </DialogHeader>
            <ChildTaskForm 
              onSuccess={() => {
                utils.task.list.invalidate();
                setIsDialogOpen(false);
              }} 
            />
          </DialogContent>
        </Dialog>
      </div>

      {!myTasks || myTasks.length === 0 ? (
        <Card className="pixel-border text-center py-8">
          <CardContent>
            <ListTodo className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No tasks yet. Create one!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {myTasks.map((task) => (
            <Card key={task.id} className="pixel-border p-3">
              <CardHeader className="p-0 mb-2">
                <CardTitle className="text-sm line-clamp-2">{task.title}</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
              </CardHeader>
              <CardContent className="p-0 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <Badge variant="outline">{task.coinReward} coins</Badge>
                  <Badge variant="outline">{task.status}</Badge>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-xs h-auto py-1"
                    onClick={() => setEditingTask(task)}
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="flex-1 text-xs h-auto py-1"
                    onClick={() => deleteTaskMutation.mutate({ id: task.id })}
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

// My Rewards Management Component
function MyRewardsManagement() {
  const { data: myRewards } = trpc.reward.list.useQuery();
  const utils = trpc.useUtils();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const deleteRewardMutation = trpc.reward.delete.useMutation({
    onSuccess: () => {
      toast.success("Reward deleted!");
      utils.reward.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const createRewardMutation = trpc.reward.create.useMutation({
    onSuccess: () => {
      toast.success("Reward created!");
      utils.reward.list.invalidate();
      setIsDialogOpen(false);
    },
    onError: (error) => toast.error(error.message),
  });

  const createRewardMutationForForm = trpc.reward.create.useMutation({
    onSuccess: () => {
      toast.success("Reward created!");
      utils.reward.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg md:text-xl text-primary">🎁 MY REWARDS</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="pixel-button text-xs md:text-sm px-2 md:px-4 py-1 md:py-2 h-auto">
              <Plus className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              <span className="hidden md:inline">CREATE REWARD</span>
              <span className="md:hidden">+</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Reward</DialogTitle>
              <DialogDescription>Create a reward for yourself to claim</DialogDescription>
            </DialogHeader>
            <ChildRewardForm 
              onSuccess={() => {
                utils.reward.list.invalidate();
                setIsDialogOpen(false);
              }} 
            />
          </DialogContent>
        </Dialog>
      </div>

      {!myRewards || myRewards.length === 0 ? (
        <Card className="pixel-border text-center py-8">
          <CardContent>
            <Gift className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No rewards yet. Create one!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(myRewards || []).map((reward) => (
            <Card key={reward.id} className="pixel-border p-3">
              <CardHeader className="p-0 mb-2">
                <CardTitle className="text-sm">{reward.title}</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">{reward.description}</p>
              </CardHeader>
              <CardContent className="p-0 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <Badge variant="outline">{reward.coinPrice} coins</Badge>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-xs h-auto py-1"
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="flex-1 text-xs h-auto py-1"
                    onClick={() => deleteRewardMutation.mutate({ id: reward.id })}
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

// Child Verification Component - shows what parents are reviewing
function ChildVerification() {
  const { data: pendingProofs } = trpc.task.getPendingProofs.useQuery();
  const { data: tasks } = trpc.task.list.useQuery();

  const getTaskTitle = (taskId: number) => {
    return tasks?.find(t => t.id === taskId)?.title || "Unknown Task";
  };

  if (!pendingProofs || pendingProofs.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl text-primary">✔️ PENDING VERIFICATION</h2>
        <Card className="pixel-border text-center py-12">
          <CardContent>
            <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-500" />
            <p className="text-muted-foreground">No pending verifications</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">✔️ PENDING VERIFICATION ({pendingProofs.length})</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pendingProofs.map((proof) => (
          <Card key={proof.id} className="pixel-border border-blue-500/50 bg-blue-500/5">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm">{getTaskTitle(proof.taskId)}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">
                    Status: <span className="text-yellow-500 font-semibold">Waiting for parent approval</span>
                  </p>
                </div>
                <Badge variant="outline" className="bg-blue-500/20">Submitted</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {proof.comment && (
                <div className="bg-background/50 p-2 rounded border border-border">
                  <p className="text-xs font-semibold mb-1">Your Comment:</p>
                  <p className="text-xs text-muted-foreground">{proof.comment}</p>
                </div>
              )}

              {proof.photoUrl && (
                <div>
                  <p className="text-xs font-semibold mb-1">Your Proof Photo:</p>
                  <img src={proof.photoUrl} alt="Task proof" className="w-full h-32 object-cover rounded border border-border" />
                </div>
              )}

              {proof.submittedAt && (
                <p className="text-xs text-muted-foreground">
                  Submitted: {new Date(proof.submittedAt).toLocaleString()}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Child Profile Component
function ChildProfile() {
  const { data: child } = trpc.child.getProfile.useQuery();

  if (!child) {
    return (
      <Card className="pixel-border text-center py-12">
        <CardContent>
          <p className="text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">👤 MY PROFILE</h2>
      
      <Card className="pixel-border">
        <CardHeader>
          <CardTitle>{child.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-background/50 p-3 rounded border border-border">
              <p className="text-xs text-muted-foreground mb-1">COINS</p>
              <p className="text-2xl font-bold text-yellow-500">{child.coinBalance || 0}</p>
            </div>
            
            <div className="bg-background/50 p-3 rounded border border-border">
              <p className="text-xs text-muted-foreground mb-1">RATING</p>
              <p className="text-2xl font-bold text-green-500">{child.rating || 0}</p>
            </div>
            
            <div className="bg-background/50 p-3 rounded border border-border">
              <p className="text-xs text-muted-foreground mb-1">RANK</p>
              <p className="text-2xl font-bold text-blue-500">Level {child.rank || 1}</p>
            </div>
            
            <div className="bg-background/50 p-3 rounded border border-border">
              <p className="text-xs text-muted-foreground mb-1">PARENT</p>
              <Badge variant="outline" className="text-xs">#{child.parentId}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Child Task Form Component
function ChildTaskForm({ onSuccess }: { onSuccess: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [reward, setReward] = useState<string>("10");
  const createTaskMutation = trpc.task.create.useMutation({
    onSuccess,
    onError: (error) => toast.error(error.message),
  });

  const handleSubmit = () => {
    if (!title.trim()) {
      toast.error("Task title is required");
      return;
    }

    createTaskMutation.mutate({
      title,
      description,
      coinReward: parseInt(reward),
    } as any);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Task Title</Label>
        <Input
          placeholder="e.g., Clean my room"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div>
        <Label>Description</Label>
        <Textarea
          placeholder="Describe what needs to be done..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div>
        <Label>Reward (coins)</Label>
        <Input
          type="number"
          min="1"
          value={reward}
          onChange={(e) => setReward(e.target.value)}
        />
      </div>

      <DialogFooter>
            <Button
              onClick={handleSubmit}
              disabled={createTaskMutation.isPending}
              className="pixel-button"
            >
              {createTaskMutation.isPending ? "Creating..." : "Create Task"}
            </Button>
      </DialogFooter>
    </div>
  );
}

// Child Reward Form Component
function ChildRewardForm({ onSuccess }: { onSuccess: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coinsCost, setCoinsCost] = useState("50");
  const createRewardMutationForForm = trpc.reward.create.useMutation({
    onSuccess,
    onError: (error) => toast.error(error.message),
  });

  const handleSubmit = () => {
    if (!title.trim()) {
      toast.error("Reward title is required");
      return;
    }

    createRewardMutationForForm.mutate({
      title,
      description,
      coinPrice: parseInt(coinsCost),
    } as any);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Reward Title</Label>
        <Input
          placeholder="e.g., Ice cream"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div>
        <Label>Description</Label>
        <Textarea
          placeholder="Describe the reward..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div>
        <Label>Cost (coins)</Label>
        <Input
          type="number"
          min="1"
          value={coinsCost}
          onChange={(e) => setCoinsCost(e.target.value)}
        />
      </div>

      <DialogFooter>
            <Button
              onClick={handleSubmit}
              disabled={createRewardMutationForForm.isPending}
              className="pixel-button"
            >
              {createRewardMutationForForm.isPending ? "Creating..." : "Create Reward"}
            </Button>
      </DialogFooter>
    </div>
  );
}


// ============= CHILD PENALTIES =============
function ChildPenalties() {
  const { data: penalties, isLoading } = trpc.penalty.list.useQuery();
  const { data: childList } = trpc.child.list.useQuery();
  const child = childList?.[0];
  const { data: history, isLoading: historyLoading } = trpc.penalty.historyByChild.useQuery(
    { childId: child?.id ?? 0 },
    { enabled: !!child?.id }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted-foreground font-mono">ЗАГРУЗКА ШТРАФОВ...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-2xl">⚠️</span>
        <h2 className="text-xl md:text-2xl font-bold font-mono text-yellow-400 uppercase tracking-wider">
          Штрафы
        </h2>
      </div>

      <p className="text-muted-foreground font-mono text-sm">
        Нарушения правил ведут к списанию коинов. Будь внимателен!
      </p>

      {/* Penalty Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {penalties?.map((penalty) => (
          <Card key={penalty.id} className="border-red-500/30 bg-red-950/10 hover:bg-red-950/20 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-2xl mt-0.5">{penalty.emoji}</span>
                  <div className="flex-1">
                    <h3 className="font-mono font-bold text-red-400 uppercase text-sm">
                      {penalty.name}
                    </h3>
                    {penalty.description && (
                      <p className="text-muted-foreground text-xs font-mono mt-1">
                        {penalty.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  {penalty.isVariable ? (
                    <Badge variant="outline" className="border-red-500/50 text-red-400 font-mono text-xs">
                      ПЕРЕМЕННАЯ
                    </Badge>
                  ) : (
                    <div className="font-mono font-bold text-red-400 text-lg">
                      -{penalty.coinCost} 🪙
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Penalty History */}
      <div className="mt-8">
        <h3 className="text-lg font-bold font-mono text-yellow-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <span>📋</span> История штрафов
        </h3>

        {historyLoading ? (
          <div className="text-muted-foreground font-mono text-sm">Загрузка...</div>
        ) : !history || history.length === 0 ? (
          <Card className="border-green-500/30 bg-green-950/10">
            <CardContent className="p-6 text-center">
              <span className="text-4xl">✅</span>
              <p className="font-mono text-green-400 mt-2">Штрафов пока нет. Так держать!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {history.map((entry) => {
              const penalty = penalties?.find(p => p.id === entry.penaltyId);
              return (
                <Card key={entry.id} className="border-red-500/20 bg-card">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span>{penalty?.emoji || '⚠️'}</span>
                        <div>
                          <span className="font-mono text-sm font-bold text-red-400">
                            {penalty?.name || 'Штраф'}
                          </span>
                          {entry.comment && (
                            <p className="text-muted-foreground text-xs font-mono mt-0.5">
                              {entry.comment}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-red-400 text-sm">
                          -{entry.coinAmount} 🪙
                        </div>
                        <div className="text-muted-foreground text-xs font-mono">
                          {new Date(entry.createdAt).toLocaleDateString('ru-RU')}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
