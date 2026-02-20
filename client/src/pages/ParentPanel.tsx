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
import { Settings, Gift, ListTodo, Coins, Plus, Trash2, Edit, Check, X, DollarSign, Download } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import React from "react";
import { RewardForm } from "@/components/RewardForm";
import { useAuth } from "@/_core/hooks/useAuth";
import Layout from "@/components/Layout";
import { RankUpNotification } from "@/components/RankUpNotification";
import { RewardVerification } from "./RewardVerification";
import ParentProfile from "./ParentProfile";
import ParentDashboard from "./ParentDashboard";
import { RewardsManagement } from "./RewardsManagement";
import { ParentTasksManagement } from "./ParentTasksManagement";
import { CoinsManagement } from "./CoinsManagement";
import { PenaltiesManagement } from "./PenaltiesManagement";
import { SettingsManagement } from "./SettingsManagement";
import { AdminManagement } from "./AdminManagement";
import SegaManagement from "./SegaManagement";

export default function ParentPanel() {
  const { user, logout } = useAuth();
  const utils = trpc.useUtils();
  const [rankUpNotification, setRankUpNotification] = useState<{ show: boolean; rankIndex: number }>({ show: false, rankIndex: 0 });
  const [activeTab, setActiveTab] = useState("tasks");

  // Prevent browser scroll restoration
  React.useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  // Scroll to top when tab changes
  React.useEffect(() => {
    const scrollContainer = document.querySelector('.flex-1.overflow-y-auto');
    if (scrollContainer) {
      scrollContainer.scrollTop = 0;
    }
  }, [activeTab]);

  // Redirect if not parent
  if (user?.status !== "parent") {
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
      <div className="flex flex-col md:h-screen md:overflow-hidden" style={{ height: 'auto' }}>
        {/* Mobile Dropdown Menu */}
        <div className="md:hidden flex-shrink-0 bg-background border-b border-border p-3">
          <Select value={activeTab} onValueChange={setActiveTab}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select section" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rewards">🎁 LOOT</SelectItem>
              <SelectItem value="tasks">✓ TASKS</SelectItem>
              <SelectItem value="verify">✔️ VERIFY</SelectItem>
              <SelectItem value="coins">💰 COINS</SelectItem>
              <SelectItem value="penalties">⚠️ PENALTIES</SelectItem>
              <SelectItem value="games">🎮 GAMES</SelectItem>
              <SelectItem value="dashboard">📊 DASHBOARD</SelectItem>
              <SelectItem value="profile">👤 PROFILE</SelectItem>
              <SelectItem value="admin">👑 ADMIN</SelectItem>
              <SelectItem value="settings">⚙️ SETTINGS</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Desktop Tabs - Sticky */}
        <div className="hidden md:flex flex-shrink-0 sticky top-0 z-50 bg-background border-b border-border">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-10 rounded-none">
              <TabsTrigger value="rewards" className="text-xs md:text-sm rounded-none">Loot</TabsTrigger>
              <TabsTrigger value="tasks" className="text-xs md:text-sm rounded-none">TASKS</TabsTrigger>
              <TabsTrigger value="verify" className="text-xs md:text-sm rounded-none">VERIFY</TabsTrigger>
              <TabsTrigger value="coins" className="text-xs md:text-sm rounded-none">COINS</TabsTrigger>
              <TabsTrigger value="penalties" className="text-xs md:text-sm rounded-none">PENALTIES</TabsTrigger>
              <TabsTrigger value="games" className="text-xs md:text-sm rounded-none">GAMES</TabsTrigger>
              <TabsTrigger value="dashboard" className="text-xs md:text-sm rounded-none">DASHBOARD</TabsTrigger>
              <TabsTrigger value="profile" className="text-xs md:text-sm rounded-none">PROFILE</TabsTrigger>
              <TabsTrigger value="admin" className="text-xs md:text-sm rounded-none">ADMIN</TabsTrigger>
              <TabsTrigger value="settings" className="text-xs md:text-sm rounded-none">SETTINGS</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Content - Scrollable with TabsContent */}
        <div className="flex-1 md:overflow-y-auto" id="tab-content-scroll">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsContent value="dashboard" className="space-y-6 p-4 md:p-8 m-0">
              <ParentDashboard />
            </TabsContent>
            <TabsContent value="profile" className="space-y-6 p-4 md:p-8 m-0">
              <ParentProfile />
            </TabsContent>
            <TabsContent value="rewards" className="space-y-6 p-4 md:p-8 m-0">
              <RewardsManagement />
            </TabsContent>
            <TabsContent value="tasks" className="space-y-6 p-4 md:p-8 m-0">
              <ParentTasksManagement />
            </TabsContent>
            <TabsContent value="verify" className="space-y-6 p-4 md:p-8 m-0">
              <RewardVerification />
            </TabsContent>
            <TabsContent value="coins" className="space-y-6 p-4 md:p-8 m-0">
              <CoinsManagement />
            </TabsContent>
            <TabsContent value="penalties" className="space-y-6 p-4 md:p-8 m-0">
              <PenaltiesManagement />
            </TabsContent>
            <TabsContent value="games" className="space-y-6 p-4 md:p-8 m-0">
              <SegaManagement />
            </TabsContent>
            <TabsContent value="settings" className="space-y-6 p-4 md:p-8 m-0">
              <SettingsManagement />
            </TabsContent>
            <TabsContent value="admin" className="space-y-6 p-4 md:p-8 m-0">
              <AdminManagement />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}

// Rewards Management imported from separate file
// Tasks Management imported from separate file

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
        <div>
          <Label>Sound URL or Upload</Label>
          <Input
            value={customSoundUrl}
            onChange={(e) => setCustomSoundUrl(e.target.value)}
            placeholder="https://example.com/sound.mp3"
          />
          <Input
            type="file"
            accept="audio/*"
            onChange={(e) => setSoundFile(e.target.files?.[0] || null)}
            className="mt-2"
          />
        </div>
      )}
      <Button type="submit" disabled={updateTaskMutation.isPending} className="w-full">
        {updateTaskMutation.isPending ? 'Updating...' : 'UPDATE TASK'}
      </Button>
    </form>
  );
}

// Task Form Component
function TaskForm({ onSuccess, initialChildId = 0, initialQuickTask }: { onSuccess: () => void; initialChildId?: number; initialQuickTask?: { title: string; description: string; reward: number } | null }) {
  const [childId, setChildId] = useState(initialChildId.toString());
  const [title, setTitle] = useState(initialQuickTask?.title || "");
  const [description, setDescription] = useState(initialQuickTask?.description || "");
  const [coinReward, setCoinReward] = useState(initialQuickTask?.reward.toString() || "");
  const [imageUrl, setImageUrl] = useState("");
  const [taskLink, setTaskLink] = useState("");
  const [isHot, setIsHot] = useState(false);
  const [useCustomSound, setUseCustomSound] = useState(false);
  const [customSoundUrl, setCustomSoundUrl] = useState("");
  const [soundFile, setSoundFile] = useState<File | null>(null);
  const [isTemporary, setIsTemporary] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [isRecurring, setIsRecurring] = useState(false);

  const { data: children } = trpc.child.list.useQuery();
  const utils = trpc.useUtils();

  const createTaskMutation = trpc.task.create.useMutation({
    onSuccess: () => {
      toast.success("Task created!");
      setTitle("");
      setDescription("");
      setCoinReward("");
      setImageUrl("");
      setTaskLink("");
      setIsHot(false);
      setUseCustomSound(false);
      setCustomSoundUrl("");
      setSoundFile(null);
      setIsTemporary(false);
      setDurationMinutes("60");
      setIsRecurring(false);
      utils.task.list.invalidate();
      onSuccess();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!childId || !title || !coinReward) {
      toast.error("Please fill in all required fields");
      return;
    }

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
    
    createTaskMutation.mutate({
      childId: parseInt(childId),
      title,
      description: description || undefined,
      coinReward: parseInt(coinReward),
      imageUrl: imageUrl || undefined,
      taskLink: taskLink || undefined,
      isHot,
      customSoundUrl: finalSoundUrl,
      isTemporary,
      durationMinutes: isTemporary ? parseInt(durationMinutes) : undefined,
      isRecurring,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Child *</Label>
        <Select value={childId} onValueChange={setChildId}>
          <SelectTrigger>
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
        <Label>Title *</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Task description" />
      </div>
      <div>
        <Label>Coin Reward *</Label>
        <Input type="number" value={coinReward} onChange={(e) => setCoinReward(e.target.value)} placeholder="100" min="1" />
      </div>
      <div>
        <Label>Image URL</Label>
        <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://example.com/image.jpg" />
      </div>
      <div>
        <Label>Task Link</Label>
        <Input value={taskLink} onChange={(e) => setTaskLink(e.target.value)} placeholder="https://example.com" />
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
          id="isTemporary"
          checked={isTemporary}
          onChange={(e) => setIsTemporary(e.target.checked)}
        />
        <Label htmlFor="isTemporary" className="cursor-pointer">⏱️ Temporary Task (Limited Time)</Label>
      </div>
      {isTemporary && (
        <div>
          <Label>Task Duration *</Label>
          <Select value={durationMinutes} onValueChange={setDurationMinutes}>
            <SelectTrigger>
              <SelectValue placeholder="Select duration..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="60">1 hour</SelectItem>
              <SelectItem value="120">2 hours</SelectItem>
              <SelectItem value="240">4 hours</SelectItem>
              <SelectItem value="480">8 hours</SelectItem>
              <SelectItem value="1440">24 hours</SelectItem>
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
        <Label htmlFor="isRecurring" className="cursor-pointer">🔄 Повторяющееся задание (Auto-republish)</Label>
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
        <div>
          <Label>Sound URL or Upload</Label>
          <Input
            value={customSoundUrl}
            onChange={(e) => setCustomSoundUrl(e.target.value)}
            placeholder="https://example.com/sound.mp3"
          />
          <Input
            type="file"
            accept="audio/*"
            onChange={(e) => setSoundFile(e.target.files?.[0] || null)}
            className="mt-2"
          />
        </div>
      )}
      <Button type="submit" disabled={createTaskMutation.isPending} className="w-full">
        {createTaskMutation.isPending ? 'Creating...' : 'CREATE TASK'}
      </Button>
    </form>
  );
}
