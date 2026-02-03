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
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { RewardForm } from "@/components/RewardForm";
import { useAuth } from "@/_core/hooks/useAuth";
import Layout from "@/components/Layout";
import { RankUpNotification } from "@/components/RankUpNotification";
import { RewardVerification } from "./RewardVerification";
import ParentProfile from "./ParentProfile";
import ParentDashboard from "./ParentDashboard";

export default function ParentPanel() {
  const { user, logout } = useAuth();
  const utils = trpc.useUtils();
  const [rankUpNotification, setRankUpNotification] = useState<{ show: boolean; rankIndex: number }>({ show: false, rankIndex: 0 });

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl text-primary">⚙️ COMMAND CENTER</h1>
            <p className="text-muted-foreground">Manage rewards, tasks, and your child's progress</p>
          </div>
          <Button variant="destructive" onClick={logout}>
            🚪 LOGOUT
          </Button>
        </div>

        <Tabs defaultValue="rewards" className="w-full">
          <TabsList className={`grid w-full ${user?.role === 'admin' ? 'grid-cols-8' : 'grid-cols-7'}`}>
            <TabsTrigger value="dashboard">DASHBOARD</TabsTrigger>
            <TabsTrigger value="profile">PROFILE</TabsTrigger>
            <TabsTrigger value="rewards">REWARDS</TabsTrigger>
            <TabsTrigger value="tasks">TASKS</TabsTrigger>
            <TabsTrigger value="verify">VERIFY</TabsTrigger>
            <TabsTrigger value="coins">COINS</TabsTrigger>
            <TabsTrigger value="settings">SETTINGS</TabsTrigger>
            {user?.role === 'admin' && <TabsTrigger value="admin">ADMIN</TabsTrigger>}
          </TabsList>

          <TabsContent value="dashboard">
            <ParentDashboard />
          </TabsContent>
          <TabsContent value="profile">
            <ParentProfile />
          </TabsContent>

          <TabsContent value="rewards">
            <RewardsManagement />
          </TabsContent>

          <TabsContent value="tasks">
            <TasksManagement />
          </TabsContent>

          <TabsContent value="verify">
            <RewardVerification />
          </TabsContent>

          <TabsContent value="coins">
            <CoinsManagement />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsManagement />
          </TabsContent>

          <TabsContent value="admin">
            <AdminManagement />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

// Rewards Management Component
function RewardsManagement() {
  const { data: rewards } = trpc.reward.list.useQuery();
  const utils = trpc.useUtils();
  const [rankUpNotification, setRankUpNotification] = useState<{ show: boolean; rankIndex: number }>({ show: false, rankIndex: 0 });
  const [editingReward, setEditingReward] = useState<any>(null);
  const [editRewardOpen, setEditRewardOpen] = useState(false);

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
              <Badge variant={reward.isAvailable ? "default" : "secondary"}>
                {reward.isAvailable ? "Available" : "Unavailable"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {reward.description && (
                <p className="text-xs text-muted-foreground">{reward.description}</p>
              )}
              {reward.imageUrl && (
                <img
                  src={reward.imageUrl}
                  alt={reward.title}
                  className="w-full h-32 object-cover rounded border border-border"
                />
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
                  onClick={() => {
                    setEditingReward(reward);
                    setEditRewardOpen(true);
                  }}
                >
                  <Edit className="w-3 h-3 mr-1" />
                  EDIT
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteRewardMutation.mutate({ id: reward.id })}
                  disabled={deleteRewardMutation.isPending}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  DELETE
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Reward Dialog */}
      <Dialog open={editRewardOpen} onOpenChange={setEditRewardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Reward</DialogTitle>
          </DialogHeader>
          {editingReward && (
            <EditRewardForm
              reward={editingReward}
              onSuccess={() => {
                utils.reward.list.invalidate();
                setEditRewardOpen(false);
                setEditingReward(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Edit Reward Form Component
function EditRewardForm({ reward, onSuccess }: { reward: any; onSuccess: () => void }) {
  const [title, setTitle] = useState(reward.title);
  const [description, setDescription] = useState(reward.description || "");
  const [coinPrice, setCoinPrice] = useState(reward.coinPrice.toString());
  const [imageUrl, setImageUrl] = useState(reward.imageUrl || "");
  const [customSoundUrl, setCustomSoundUrl] = useState(reward.customSoundUrl || "");
  const [hasCustomSound, setHasCustomSound] = useState(!!reward.customSoundUrl);
  const [isAvailable, setIsAvailable] = useState(reward.isAvailable);

  const updateRewardMutation = trpc.reward.update.useMutation({
    onSuccess: () => {
      toast.success("Reward updated!");
      onSuccess();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateRewardMutation.mutate({
      id: reward.id,
      title: title || undefined,
      description: description || undefined,
      coinPrice: coinPrice ? Number(coinPrice) : undefined,
      imageUrl: imageUrl || undefined,
      customSoundUrl: hasCustomSound ? customSoundUrl || undefined : null,
      isAvailable,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Reward Title</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <Label>Coin Price</Label>
        <Input type="number" value={coinPrice} onChange={(e) => setCoinPrice(e.target.value)} min="1" />
      </div>
      <div>
        <Label>Image URL</Label>
        <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isAvailable"
          checked={isAvailable}
          onChange={(e) => setIsAvailable(e.target.checked)}
        />
        <Label htmlFor="isAvailable" className="cursor-pointer">Available for purchase</Label>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="hasCustomSound"
          checked={hasCustomSound}
          onChange={(e) => setHasCustomSound(e.target.checked)}
        />
        <Label htmlFor="hasCustomSound" className="cursor-pointer">🎵 Custom Sound Effect</Label>
      </div>
      {hasCustomSound && (
        <div className="space-y-3">
          <div>
            <Label>Upload Sound File</Label>
            <Input
              type="file"
              accept="audio/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    setCustomSoundUrl(event.target?.result as string);
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="cursor-pointer"
            />
          </div>
          <div>
            <Label>Or paste Sound URL</Label>
            <Input
              type="text"
              placeholder="https://example.com/sound.mp3"
              value={customSoundUrl}
              onChange={(e) => setCustomSoundUrl(e.target.value)}
            />
          </div>
          {customSoundUrl && (
            <audio controls className="w-full">
              <source src={customSoundUrl} />
              Your browser does not support the audio element.
            </audio>
          )}
        </div>
      )}
      <Button type="submit" className="w-full" disabled={updateRewardMutation.isPending}>
        {updateRewardMutation.isPending ? "Updating..." : "Update Reward"}
      </Button>
    </form>
  );
}

// Tasks Management Component
function TasksManagement() {
  const { data: tasks } = trpc.task.list.useQuery();
  const { data: children } = trpc.child.list.useQuery();
  const utils = trpc.useUtils();
  const [rankUpNotification, setRankUpNotification] = useState<{ show: boolean; rankIndex: number }>({ show: false, rankIndex: 0 });
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [selectedQuickTask, setSelectedQuickTask] = useState<{ title: string; description: string; reward: number } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const filteredTasks = selectedChildId ? tasks?.filter(t => t.childId === selectedChildId) : tasks;

  const [editingTask, setEditingTask] = useState<any>(null);
  const [editTaskOpen, setEditTaskOpen] = useState(false);

  const deleteTaskMutation = trpc.task.delete.useMutation({
    onSuccess: () => {
      toast.success("Task deleted!");
      utils.task.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateTaskMutation = trpc.task.update.useMutation({
    onSuccess: () => {
      toast.success("Task updated!");
      utils.task.list.invalidate();
      setEditTaskOpen(false);
      setEditingTask(null);
    },
    onError: (error) => toast.error(error.message),
  });

  const createQuickTaskMutation = trpc.task.create.useMutation({
    onSuccess: () => {
      toast.success("Quick task created!");
      utils.task.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const quickTasks = [
    { title: "Wake Up On Time", description: "Wake up before 7 AM", reward: 30 },
    { title: "Brush Teeth", description: "Brush teeth morning and evening", reward: 10 },
    { title: "Do Homework", description: "Complete all homework assignments", reward: 50 },
    { title: "Clean Room", description: "Keep your room clean and organized", reward: 25 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl text-primary">MANAGE TASKS</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
            <TaskForm 
              onSuccess={() => {
                utils.task.list.invalidate();
                setIsDialogOpen(false);
                setSelectedQuickTask(null);
              }} 
              initialQuickTask={selectedQuickTask}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Mandatory Tasks */}
      <Card className="pixel-border border-primary/50 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-sm">⚡ QUICK MANDATORY TASKS</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {quickTasks.map((task) => (
              <Button
                key={task.title}
                variant="outline"
                size="sm"
                className="justify-start text-left h-auto py-2 px-3"
                onClick={() => {
                  setSelectedQuickTask(task);
                  setIsDialogOpen(true);
                }}
                disabled={createQuickTaskMutation.isPending}
              >
                <Plus className="w-3 h-3 mr-2 flex-shrink-0" />
                <div className="flex-1">
                  <div className="font-semibold text-xs">{task.title}</div>
                  <div className="text-xs text-muted-foreground">{task.reward} coins</div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Child Filter */}
      {children && children.length > 0 && (
        <Card className="pixel-border">
          <CardContent className="pt-6">
            <Label>Filter by Child</Label>
            <Select value={selectedChildId?.toString() || "all"} onValueChange={(v) => setSelectedChildId(v === "all" ? null : Number(v))}>
              <SelectTrigger>
                <SelectValue placeholder="All children" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All children</SelectItem>
                {children.map((child) => (
                  <SelectItem key={child.id} value={child.id.toString()}>
                    {child.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {/* All Tasks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTasks?.map((task) => (
          <Card key={task.id} className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm">{task.title}</CardTitle>
              <Badge variant="outline">{task.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {task.imageUrl && (
                <img src={task.imageUrl} alt={task.title} className="w-full h-32 object-cover rounded border border-border" />
              )}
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
              {task.taskLink && (
                <a href={task.taskLink} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline block">
                  Link to task details
                </a>
              )}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingTask(task);
                    setEditTaskOpen(true);
                  }}
                >
                  <Edit className="w-3 h-3 mr-1" />
                  EDIT
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteTaskMutation.mutate({ id: task.id })}
                  disabled={deleteTaskMutation.isPending}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  DELETE
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Task Dialog */}
      <Dialog open={editTaskOpen} onOpenChange={setEditTaskOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <EditTaskForm
              task={editingTask}
              onSuccess={() => {
                utils.task.list.invalidate();
                setEditTaskOpen(false);
                setEditingTask(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Edit Task Form Component
function EditTaskForm({ task, onSuccess }: { task: any; onSuccess: () => void }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [coinReward, setCoinReward] = useState(task.coinReward.toString());
  const [imageUrl, setImageUrl] = useState(task.imageUrl || "");
  const [taskLink, setTaskLink] = useState(task.taskLink || "");
  const [isHot, setIsHot] = useState(task.isHot || false);
  const [useCustomSound, setUseCustomSound] = useState(!!task.customSoundUrl);
  const [customSoundUrl, setCustomSoundUrl] = useState(task.customSoundUrl || "");
  const [soundFile, setSoundFile] = useState<File | null>(null);

  const updateTaskMutation = trpc.task.update.useMutation({
    onSuccess: () => {
      toast.success("Task updated!");
      onSuccess();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalSoundUrl = useCustomSound ? customSoundUrl : undefined;
    
    // Upload sound file if selected
    if (soundFile && useCustomSound) {
      const formData = new FormData();
      formData.append('file', soundFile);
      try {
        const response = await fetch('/api/upload/sound', {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        finalSoundUrl = data.url;
      } catch (error) {
        toast.error('Failed to upload sound file');
        return;
      }
    }
    
    updateTaskMutation.mutate({
      id: task.id,
      title: title || undefined,
      description: description || undefined,
      coinReward: coinReward ? Number(coinReward) : undefined,
      imageUrl: imageUrl || undefined,
      taskLink: taskLink || undefined,
      isHot,
      customSoundUrl: finalSoundUrl,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Task Title</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <Label>Coin Reward</Label>
        <Input type="number" value={coinReward} onChange={(e) => setCoinReward(e.target.value)} min="1" />
      </div>
      <div>
        <Label>Image URL</Label>
        <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
      </div>
      <div>
        <Label>Task Link</Label>
        <Input value={taskLink} onChange={(e) => setTaskLink(e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isHot"
          checked={isHot}
          onChange={(e) => setIsHot(e.target.checked)}
        />
        <Label htmlFor="isHot" className="cursor-pointer">Hot Task (Urgent)</Label>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="useCustomSound"
          checked={useCustomSound}
          onChange={(e) => setUseCustomSound(e.target.checked)}
        />
        <Label htmlFor="useCustomSound" className="cursor-pointer">Custom Sound</Label>
      </div>
      {useCustomSound && (
        <div className="space-y-2 p-2 border border-border rounded bg-blue-500/5">
          <div>
            <Label>Upload Sound File</Label>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setSoundFile(e.target.files?.[0] || null)}
              className="w-full"
            />
          </div>
          <div>
            <Label>Or enter Sound URL</Label>
            <Input
              type="url"
              value={customSoundUrl}
              onChange={(e) => setCustomSoundUrl(e.target.value)}
              placeholder="https://example.com/sound.mp3"
            />
          </div>
          {(customSoundUrl || soundFile) && (
            <audio controls className="w-full" src={soundFile ? URL.createObjectURL(soundFile) : customSoundUrl} />
          )}
        </div>
      )}
      <Button type="submit" className="w-full" disabled={updateTaskMutation.isPending}>
        {updateTaskMutation.isPending ? "Updating..." : "Update Task"}
      </Button>
    </form>
  );
}

// Task Form Component
function TaskForm({ onSuccess, initialChildId = 0, initialQuickTask }: { onSuccess: () => void; initialChildId?: number; initialQuickTask?: { title: string; description: string; reward: number } | null }) {
  const [title, setTitle] = useState(initialQuickTask?.title || "");
  const [description, setDescription] = useState(initialQuickTask?.description || "");
  const [coinReward, setCoinReward] = useState(initialQuickTask?.reward.toString() || "10");
  const [imageUrl, setImageUrl] = useState("");
  const [taskLink, setTaskLink] = useState("");
  const [selectedChildId, setSelectedChildId] = useState<number>(initialChildId);
  const [isHot, setIsHot] = useState(false);
  const [useCustomSound, setUseCustomSound] = useState(false);
  const [customSoundUrl, setCustomSoundUrl] = useState("");
  const [soundFile, setSoundFile] = useState<File | null>(null);
  
  const { data: children } = trpc.child.list.useQuery();

  const createTaskMutation = trpc.task.create.useMutation({
    onSuccess: () => {
      toast.success("Task created!");
      setTitle("");
      setDescription("");
      setCoinReward("10");
      setImageUrl("");
      setTaskLink("");
      setIsHot(false);
      setUseCustomSound(false);
      setCustomSoundUrl("");
      setSoundFile(null);
      onSuccess();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleSoundFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setSoundFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setCustomSoundUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Assign to Child *</Label>
        <Select 
          value={selectedChildId?.toString() || ""} 
          onValueChange={(v) => setSelectedChildId(Number(v))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select child..." />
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
      <div>
        <Label>Image URL (optional)</Label>
        <Input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://example.com/image.jpg"
        />
        {imageUrl && (
          <img src={imageUrl} alt="Preview" className="w-full h-32 object-cover rounded mt-2 border border-border" />
        )}
      </div>
      <div>
        <Label>Task Link (optional)</Label>
        <Input
          type="url"
          value={taskLink}
          onChange={(e) => setTaskLink(e.target.value)}
          placeholder="https://example.com/task-details"
        />
      </div>
      <div className="flex items-center gap-2 p-3 border border-border rounded bg-orange-500/10">
        <input
          type="checkbox"
          id="isHot"
          checked={isHot}
          onChange={(e) => setIsHot(e.target.checked)}
          className="w-4 h-4 cursor-pointer"
        />
        <Label htmlFor="isHot" className="cursor-pointer flex items-center gap-2">
          🔥 Hot Task (Urgent & Bonus Reward)
        </Label>
      </div>
      <div className="flex items-center gap-2 p-3 border border-border rounded bg-blue-500/10">
        <input
          type="checkbox"
          id="useCustomSound"
          checked={useCustomSound}
          onChange={(e) => setUseCustomSound(e.target.checked)}
          className="w-4 h-4 cursor-pointer"
        />
        <Label htmlFor="useCustomSound" className="cursor-pointer flex items-center gap-2">
          🎵 Custom Sound Effect
        </Label>
      </div>
      {useCustomSound && (
        <div className="space-y-3 p-3 border border-border rounded bg-blue-500/5">
          <div>
            <Label>Upload Sound File (MP3, WAV, OGG - max 5MB)</Label>
            <input
              type="file"
              accept="audio/mpeg,audio/wav,audio/ogg"
              onChange={handleSoundFileChange}
              className="w-full"
            />
          </div>
          <div className="text-sm text-muted-foreground">OR</div>
          <div>
            <Label>Paste Sound URL</Label>
            <Input
              type="url"
              value={customSoundUrl}
              onChange={(e) => setCustomSoundUrl(e.target.value)}
              placeholder="https://example.com/sound.mp3"
            />
          </div>
          {customSoundUrl && (
            <div>
              <Label>Preview</Label>
              <audio controls className="w-full" src={customSoundUrl} />
            </div>
          )}
        </div>
      )}
      <DialogFooter>
        <Button
          onClick={() =>
            createTaskMutation.mutate({
              title,
              description,
              coinReward: parseInt(coinReward),
              childId: selectedChildId,
              imageUrl: imageUrl || undefined,
              taskLink: taskLink || undefined,
              isHot,
              customSoundUrl: useCustomSound ? customSoundUrl : undefined,
            })
          }
          disabled={!title || !coinReward || !selectedChildId || createTaskMutation.isPending}
        >
          Create Task
        </Button>
      </DialogFooter>
    </div>
  );
}

// Task Verification Component
function TaskVerification() {
  const { data: tasks } = trpc.task.listPendingProofs.useQuery();
  const utils = trpc.useUtils();
  const [rankUpNotification, setRankUpNotification] = useState<{ show: boolean; rankIndex: number }>({ show: false, rankIndex: 0 });
  const [expandedTaskId, setExpandedTaskId] = useState<number | null>(null);

  const verifyMutation = trpc.task.verify.useMutation({
    onSuccess: (data) => {
      toast.success("Task verified!");
      utils.task.listPendingProofs.invalidate();
      if (data.rankUp) {
        setRankUpNotification({ show: true, rankIndex: data.newRankIndex });
      }
    },
    onError: (error) => toast.error(error.message),
  });

  if (!tasks || tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No tasks pending verification</p>
      </div>
    );
  }

  return (
    <>
      <RankUpNotification
        rankIndex={rankUpNotification.rankIndex}
        isVisible={rankUpNotification.show}
        onClose={() => setRankUpNotification({ show: false, rankIndex: 0 })}
      />

      <div className="space-y-4">
        <h2 className="text-xl text-primary">VERIFY COMPLETED TASKS</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map((task) => (
            <TaskVerificationCard
              key={task.id}
              task={task}
              isExpanded={expandedTaskId === task.id}
              onToggleExpand={() =>
                setExpandedTaskId(expandedTaskId === task.id ? null : task.id)
              }
              onApprove={(taskId) =>
                verifyMutation.mutate({ taskId, approved: true })
              }
              onReject={(taskId) =>
                verifyMutation.mutate({ taskId, approved: false })
              }
              isVerifying={verifyMutation.isPending}
            />
          ))}
        </div>
      </div>
    </>
  );
}

// Task Verification Card Component
function TaskVerificationCard({
  task,
  isExpanded,
  onToggleExpand,
  onApprove,
  onReject,
  isVerifying,
}: {
  task: any;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onApprove: (taskId: number) => void;
  onReject: (taskId: number) => void;
  isVerifying: boolean;
}) {
  const handleApprove = () => {
    onApprove(task.id);
  };

  const handleReject = () => {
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
        <div className="flex items-center justify-between">
          <span className="text-xs">Reward:</span>
          <div className="coin-display flex items-center gap-1">
            <Coins className="w-4 h-4" />
            {task.coinReward}
          </div>
        </div>
        <button
          onClick={onToggleExpand}
          className="w-full text-left px-3 py-2 border border-dashed border-primary/50 rounded hover:bg-primary/5 transition-colors text-xs font-mono"
        >
          📸 PROOF SUBMITTED: {isExpanded ? "▼" : "▶"}
        </button>
        {isExpanded && (
          <div className="border-t border-border pt-3 space-y-2">
            <p className="text-xs text-muted-foreground">Proof details would appear here</p>
          </div>
        )}
        <div className="flex gap-2">
          <button
            onClick={handleApprove}
            disabled={isVerifying}
            style={{
              backgroundColor: "#00FF00",
              color: "#000000",
              border: "2px solid #00AA00",
              padding: "8px 16px",
              fontFamily: "monospace",
              fontWeight: "bold",
              cursor: isVerifying ? "not-allowed" : "pointer",
              opacity: isVerifying ? 0.5 : 1,
            }}
          >
            ✓ APPROVE
          </button>
          <button
            onClick={handleReject}
            disabled={isVerifying}
            style={{
              backgroundColor: "#FF0000",
              color: "#FFFFFF",
              border: "2px solid #AA0000",
              padding: "8px 16px",
              fontFamily: "monospace",
              fontWeight: "bold",
              cursor: isVerifying ? "not-allowed" : "pointer",
              opacity: isVerifying ? 0.5 : 1,
            }}
          >
            ✕ REJECT
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

// Coins Management Component
function CoinsManagement() {
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [operation, setOperation] = useState<"add" | "subtract">("add");
  const { data: children } = trpc.child.list.useQuery();
  const utils = trpc.useUtils();
  const [rankUpNotification, setRankUpNotification] = useState<{ show: boolean; rankIndex: number }>({ show: false, rankIndex: 0 });

  const addCoinsMutation = trpc.transaction.manual.useMutation({
    onSuccess: () => {
      toast.success(operation === "add" ? "Coins added!" : "Coins deducted!");
      utils.child.list.invalidate();
      setAmount("");
      setDescription("");
    },
    onError: (error) => toast.error(error.message),
  });

  const handleTransaction = () => {
    if (!selectedChildId || !amount || !description) return;

    const finalAmount = operation === "subtract" ? -parseInt(amount) : parseInt(amount);
    addCoinsMutation.mutate({
      childId: selectedChildId,
      amount: finalAmount,
      description,
    });
  };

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
            <Label>Operation</Label>
            <Select value={operation} onValueChange={(v) => setOperation(v as "add" | "subtract")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="add">➕ Add Coins</SelectItem>
                <SelectItem value="subtract">➖ Subtract Coins</SelectItem>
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
              placeholder="Enter description (e.g., Bonus, Penalty)"
            />
          </div>
          <Button
            onClick={handleTransaction}
            disabled={!selectedChildId || !amount || !description || addCoinsMutation.isPending}
            variant={operation === "subtract" ? "destructive" : "default"}
          >
            {operation === "add" ? "Add Coins" : "Subtract Coins"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// Settings Management Component
function SettingsManagement() {
  const [exchangeRate, setExchangeRate] = useState("");
  const { data: settings } = trpc.settings.getExchangeRate.useQuery();
  const utils = trpc.useUtils();
  const [rankUpNotification, setRankUpNotification] = useState<{ show: boolean; rankIndex: number }>({ show: false, rankIndex: 0 });

  const updateSettingMutation = trpc.settings.set.useMutation({
    onSuccess: () => {
      toast.success("Exchange rate updated!");
      utils.settings.get.invalidate();
      setExchangeRate("");
    },
    onError: (error: any) => toast.error(error.message),
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-primary">SETTINGS</h2>
      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-sm">💱 Currency Exchange Rate</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>1 EURO = ? COINS</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={exchangeRate || settings || ""}
                onChange={(e) => setExchangeRate(e.target.value)}
                placeholder="e.g., 15"
              />
              <Button
                onClick={() =>
                  exchangeRate &&
                  updateSettingMutation.mutate({
                    key: "exchange_rate",
                    value: exchangeRate,
                  })
                }
                disabled={!exchangeRate || updateSettingMutation.isPending}
              >
                <Check className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Current rate: 1 EURO = {settings || "15"} COINS
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


// Admin Management Component
function AdminManagement() {
  const { data: parents } = trpc.admin.listAllParents.useQuery();
  const { data: children } = trpc.child.list.useQuery();
  const utils = trpc.useUtils();
  const [selectedParentId, setSelectedParentId] = useState<number | null>(null);
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedUserForRole, setSelectedUserForRole] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [parentChildren, setParentChildren] = useState<any[]>([]);
  const { data: allUsers } = trpc.admin.getAllUsers.useQuery();
  
  const createFromUserMutation = trpc.child.createFromUser.useMutation({
    onSuccess: () => {
      toast.success("Child profile created and assigned!");
      setSelectedUserId(null);
      setSelectedParentId(null);
      utils.child.list.invalidate();
      utils.admin.listAllParents.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const assignMutation = trpc.admin.assignChildToParent.useMutation({
    onSuccess: () => {
      toast.success("Child assigned to parent!");
      setSelectedParentId(null);
      setSelectedChildId(null);
      utils.admin.listAllParents.invalidate();
      utils.child.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const removeMutation = trpc.admin.removeChildFromParent.useMutation({
    onSuccess: () => {
      toast.success("Child removed from parent!");
      utils.admin.listAllParents.invalidate();
      utils.child.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const { data: queryParentChildren } = trpc.admin.getParentChildren.useQuery(
    { parentId: selectedParentId || 0 },
    { enabled: selectedParentId !== null }
  );

  const handleSelectParent = (parentId: number) => {
    setSelectedParentId(parentId);
  };

  const handleAssignChild = () => {
    if (!selectedParentId || !selectedChildId) {
      toast.error("Please select both parent and child");
      return;
    }
    assignMutation.mutate({ parentId: selectedParentId, childId: selectedChildId });
  };

  const handleRemoveChild = (parentId: number, childId: number) => {
    removeMutation.mutate({ parentId, childId });
  };
  
  const handleCreateFromUser = () => {
    if (!selectedParentId || !selectedUserId) {
      toast.error("Please select both parent and user");
      return;
    }
    createFromUserMutation.mutate({ parentId: selectedParentId, userId: selectedUserId });
  };

  const updateUserStatusMutation = trpc.admin.updateUserStatus.useMutation({
    onSuccess: () => {
      toast.success("User role updated!");
      setSelectedUserForRole(null);
      setSelectedRole('');
      utils.admin.getAllUsers.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const unlinkChildMutation = trpc.admin.unlinkChild.useMutation({
    onSuccess: () => {
      toast.success("Child unlinked from parent!");
      utils.admin.listAllParents.invalidate();
      utils.child.list.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleUpdateUserStatus = () => {
    if (!selectedUserForRole || !selectedRole) {
      toast.error("Please select both user and role");
      return;
    }
    updateUserStatusMutation.mutate({ userId: selectedUserForRole, status: selectedRole as 'parent' | 'child' });
  };

  return (
    <div className="space-y-6">
      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-primary">👥 MANAGE PARENT-CHILD RELATIONSHIPS</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Select Parent</Label>
              <Select value={selectedParentId?.toString() || ""} onValueChange={(v) => handleSelectParent(Number(v))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose parent..." />
                </SelectTrigger>
                <SelectContent>
                  {parents?.map((parent) => (
                    <SelectItem key={parent.id} value={parent.id.toString()}>
                      {parent.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Select Child to Assign</Label>
              <Select value={selectedChildId?.toString() || ""} onValueChange={(v) => setSelectedChildId(Number(v))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose child..." />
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
          </div>

          <Button onClick={handleAssignChild} disabled={!selectedParentId || !selectedChildId} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Assign Child to Parent
          </Button>
        </CardContent>
      </Card>
      
      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-primary">👤 CREATE CHILD PROFILE FROM USER</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Select Parent</Label>
              <Select value={selectedParentId?.toString() || ""} onValueChange={(v) => setSelectedParentId(Number(v))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose parent..." />
                </SelectTrigger>
                <SelectContent>
                  {parents?.map((parent) => (
                    <SelectItem key={parent.id} value={parent.id.toString()}>
                      {parent.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Select User to Convert</Label>
              <Select value={selectedUserId?.toString() || ""} onValueChange={(v) => setSelectedUserId(Number(v))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose user..." />
                </SelectTrigger>
                <SelectContent>
                  {allUsers?.filter(u => u.status === 'undefined' || u.status === 'child').map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.name} ({user.status})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Button onClick={handleCreateFromUser} disabled={!selectedParentId || !selectedUserId} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Create Child Profile
          </Button>
        </CardContent>
      </Card>

      {selectedParentId && (
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="text-primary">👨‍👧‍👦 Children Assigned to {parents?.find((p) => p.id === selectedParentId)?.name}</CardTitle>
          </CardHeader>
          <CardContent>
            {(!queryParentChildren || queryParentChildren.length === 0) ? (
              <p className="text-muted-foreground">No children assigned yet</p>
            ) : (
              <div className="space-y-2">
                {(queryParentChildren || []).map((child) => (
                  <div key={child.id} className="flex items-center justify-between p-3 border border-border rounded">
                    <div>
                      <p className="font-semibold">{child.name}</p>
                      <p className="text-xs text-muted-foreground">Balance: {child.coinBalance} coins</p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleRemoveChild(selectedParentId, child.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-primary">👤 ASSIGN USER ROLE</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Select User</Label>
              <Select value={selectedUserForRole?.toString() || ""} onValueChange={(v) => setSelectedUserForRole(Number(v))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose user..." />
                </SelectTrigger>
                <SelectContent>
                  {allUsers?.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.name} ({user.status})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Select Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose role..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="parent">👨‍👩‍👧 Parent</SelectItem>
                  <SelectItem value="child">👶 Child</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Button onClick={handleUpdateUserStatus} disabled={!selectedUserForRole || !selectedRole} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Assign Role
          </Button>
        </CardContent>
      </Card>

      <Card className="pixel-border">
        <CardHeader>
          <CardTitle className="text-primary">🔗 UNLINK CHILD FROM PARENT</CardTitle>
          <p className="text-xs text-muted-foreground mt-2">Remove parent-child relationship. Child will remain in system.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {!children || children.length === 0 ? (
            <p className="text-sm text-muted-foreground">No children to unlink</p>
          ) : (
            <div className="space-y-2">
              {children.map((child) => (
                <div key={child.id} className="flex items-center justify-between p-3 border border-border rounded">
                  <div className="flex-1">
                    <p className="font-semibold">{child.name}</p>
                    <p className="text-xs text-muted-foreground">Balance: {child.coinBalance} coins</p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      if (confirm(`Are you sure you want to unlink "${child.name}" from their parent? The child will remain in the system.`)) {
                        unlinkChildMutation.mutate({ childId: child.id });
                      }
                    }}
                    disabled={unlinkChildMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
