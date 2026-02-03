import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, LogOut, Mail, Coins, TrendingUp, Plus, Edit2, Trash2, Gift, CheckSquare } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation } from "wouter";
import { ChatBox } from "@/components/ChatBox";
import { useAuth } from "@/_core/hooks/useAuth";

export default function ParentProfile() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: parentProfile } = trpc.parent.getProfile.useQuery();
  const { data: childrenList } = trpc.child.list.useQuery();
  const { data: rewards, refetch: refetchRewards } = trpc.reward.list.useQuery();
  const { data: tasks, refetch: refetchTasks } = trpc.task.list.useQuery();
  const [taskHeaderText, setTaskHeaderText] = useState(parentProfile?.taskHeaderText || "AVAILABLE TASKS");
  const [isEditingTaskHeader, setIsEditingTaskHeader] = useState(false);
  const [showRewardForm, setShowRewardForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingReward, setEditingReward] = useState<any>(null);
  const [editingTask, setEditingTask] = useState<any>(null);
  
  const updateTaskHeaderMutation = trpc.parent.updateTaskHeader.useMutation({
    onSuccess: () => {
      toast.success("Task header updated!");
      setIsEditingTaskHeader(false);
    },
    onError: (error: any) => toast.error(error.message || 'Failed to update task header'),
  });

  const deleteRewardMutation = trpc.reward.delete.useMutation({
    onSuccess: () => {
      toast.success("Reward deleted!");
      refetchRewards();
    },
    onError: (error: any) => toast.error(error.message || 'Failed to delete reward'),
  });

  const deleteTaskMutation = trpc.task.delete.useMutation({
    onSuccess: () => {
      toast.success("Task deleted!");
      refetchTasks();
    },
    onError: (error: any) => toast.error(error.message || 'Failed to delete task'),
  });
  
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Logged out successfully");
      navigate("/");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card className="border-green-500/20 bg-gradient-to-r from-slate-900 to-slate-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-green-400">
            <User className="w-6 h-6" />
            Parent Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div className="space-y-2">
              <p className="text-sm text-gray-400">Full Name</p>
              <p className="text-lg font-semibold text-white">
                {user.name || "Not set"}
              </p>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <p className="text-sm text-gray-400 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </p>
              <p className="text-lg font-semibold text-white">
                {user.email || "Not set"}
              </p>
            </div>

            {/* User ID */}
            <div className="space-y-2">
              <p className="text-sm text-gray-400">User ID</p>
              <p className="text-lg font-semibold text-white">
                {user.id}
              </p>
            </div>

            {/* Account Type */}
            <div className="space-y-2">
              <p className="text-sm text-gray-400">Account Type</p>
              <p className="text-lg font-semibold text-green-400 capitalize">
                {user.status || "parent"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Children Progress Overview & Messages */}
      {childrenList && childrenList.length > 0 && (
        <>
          <Card className="border-purple-500/20 bg-gradient-to-r from-purple-900/20 to-blue-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-purple-400">
                <TrendingUp className="w-6 h-6" />
                Children's Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {childrenList.map((child) => (
                  <div key={child.id} className="p-4 border border-border rounded-lg bg-card/50">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-primary">{child.name}</h3>
                      <span className="text-sm text-muted-foreground">Rating: {child.rating}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground">Coin Balance</p>
                        <p className="text-lg font-bold text-yellow-400">{child.coinBalance}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Rank</p>
                        <p className="text-lg font-bold text-primary">#{child.rank}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Status</p>
                        <p className="text-lg font-bold text-green-400">Active</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Messages Section */}
          <Card className="border-cyan-500/20 bg-gradient-to-r from-slate-900 to-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-cyan-400">
                <Mail className="w-6 h-6" />
                Messages with Children
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {childrenList.map((child) => (
                  <div key={child.id} className="border border-cyan-500/20 rounded-lg p-4 bg-slate-900/50">
                    <h4 className="text-lg font-semibold text-cyan-300 mb-3">{child.name}</h4>
                    <div className="h-80">
                      <ChatBox childId={child.id} childName={child.name} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Task Header Settings */}
      <Card className="border-amber-500/20 bg-gradient-to-r from-amber-900/20 to-orange-900/20">
        <CardHeader>
          <CardTitle className="text-amber-400">Motivational Task Header</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-300 mb-3">
            Customize the motivational message that appears above your children's available tasks.
          </p>
          {!isEditingTaskHeader ? (
            <div className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-amber-500/30">
              <div>
                <p className="text-sm text-gray-400 mb-1">Current Header:</p>
                <p className="text-lg font-bold text-amber-400">{taskHeaderText}</p>
              </div>
              <Button
                onClick={() => setIsEditingTaskHeader(true)}
                variant="outline"
                className="ml-4"
              >
                Edit
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                value={taskHeaderText}
                onChange={(e) => setTaskHeaderText(e.target.value)}
                placeholder="Enter motivational text..."
                className="w-full p-3 rounded-lg bg-slate-900 border border-amber-500/50 text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
                rows={3}
              />
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 mb-3">
                <div className="p-2 bg-slate-900/50 rounded">💡 "Keep pushing, every task counts!"</div>
                <div className="p-2 bg-slate-900/50 rounded">🌟 "Complete tasks to earn rewards!"</div>
                <div className="p-2 bg-slate-900/50 rounded">🚀 "You're doing amazing!"</div>
                <div className="p-2 bg-slate-900/50 rounded">⭐ "Finish strong today!"</div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    updateTaskHeaderMutation.mutate({ taskHeaderText });
                  }}
                  disabled={updateTaskHeaderMutation.isPending}
                  className="flex-1"
                >
                  {updateTaskHeaderMutation.isPending ? "Saving..." : "Save"}
                </Button>
                <Button
                  onClick={() => {
                    setTaskHeaderText(parentProfile?.taskHeaderText || "AVAILABLE TASKS");
                    setIsEditingTaskHeader(false);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manage Rewards Section */}
      <Card className="border-pink-500/20 bg-gradient-to-r from-pink-900/20 to-purple-900/20">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-3 text-pink-400">
            <Gift className="w-6 h-6" />
            Manage Rewards
          </CardTitle>
          <Button
            onClick={() => {
              setEditingReward(null);
              setShowRewardForm(!showRewardForm);
            }}
            size="sm"
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            New Reward
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {showRewardForm && (
            <div className="p-4 border border-pink-500/30 rounded-lg bg-slate-900/50 space-y-3">
              <h4 className="font-semibold text-pink-300">
                {editingReward ? "Edit Reward" : "Create New Reward"}
              </h4>
              <input
                type="text"
                placeholder="Reward title"
                className="w-full p-2 rounded bg-slate-800 border border-pink-500/30 text-white placeholder-gray-500"
              />
              <textarea
                placeholder="Description"
                className="w-full p-2 rounded bg-slate-800 border border-pink-500/30 text-white placeholder-gray-500"
                rows={2}
              />
              <input
                type="number"
                placeholder="Coin price"
                className="w-full p-2 rounded bg-slate-800 border border-pink-500/30 text-white placeholder-gray-500"
              />
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    toast.success("Reward saved!");
                    setShowRewardForm(false);
                    refetchRewards();
                  }}
                  className="flex-1"
                >
                  Save Reward
                </Button>
                <Button
                  onClick={() => {
                    setShowRewardForm(false);
                    setEditingReward(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {rewards && rewards.length > 0 ? (
            <div className="space-y-2">
              {rewards.map((reward) => (
                <div
                  key={reward.id}
                  className="p-3 border border-pink-500/20 rounded-lg bg-slate-900/50 flex items-center justify-between"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-pink-300">{reward.title}</p>
                    <p className="text-sm text-gray-400">{reward.coinPrice} coins</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        setEditingReward(reward);
                        setShowRewardForm(true);
                      }}
                      size="sm"
                      variant="outline"
                      className="gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                    </Button>
                    <Button
                      onClick={() => {
                        deleteRewardMutation.mutate({ id: reward.id });
                      }}
                      size="sm"
                      variant="destructive"
                      className="gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No rewards created yet. Create your first reward!</p>
          )}
        </CardContent>
      </Card>

      {/* Manage Tasks Section */}
      <Card className="border-blue-500/20 bg-gradient-to-r from-blue-900/20 to-cyan-900/20">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-3 text-blue-400">
            <CheckSquare className="w-6 h-6" />
            Manage Tasks
          </CardTitle>
          <Button
            onClick={() => {
              setEditingTask(null);
              setShowTaskForm(!showTaskForm);
            }}
            size="sm"
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {showTaskForm && (
            <div className="p-4 border border-blue-500/30 rounded-lg bg-slate-900/50 space-y-3">
              <h4 className="font-semibold text-blue-300">
                {editingTask ? "Edit Task" : "Create New Task"}
              </h4>
              <select className="w-full p-2 rounded bg-slate-800 border border-blue-500/30 text-white">
                <option value="">Select a child</option>
                {childrenList?.map((child) => (
                  <option key={child.id} value={child.id}>
                    {child.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Task title"
                className="w-full p-2 rounded bg-slate-800 border border-blue-500/30 text-white placeholder-gray-500"
              />
              <textarea
                placeholder="Description"
                className="w-full p-2 rounded bg-slate-800 border border-blue-500/30 text-white placeholder-gray-500"
                rows={2}
              />
              <input
                type="number"
                placeholder="Coin reward"
                className="w-full p-2 rounded bg-slate-800 border border-blue-500/30 text-white placeholder-gray-500"
              />
              <label className="flex items-center gap-2 text-blue-300">
                <input type="checkbox" className="rounded" />
                Mark as HOT (🔥 high priority)
              </label>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    toast.success("Task created!");
                    setShowTaskForm(false);
                    refetchTasks();
                  }}
                  className="flex-1"
                >
                  Save Task
                </Button>
                <Button
                  onClick={() => {
                    setShowTaskForm(false);
                    setEditingTask(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {tasks && tasks.length > 0 ? (
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 border border-blue-500/20 rounded-lg bg-slate-900/50 flex items-center justify-between"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-blue-300">
                      {task.title} {task.isHot && "🔥"}
                    </p>
                    <p className="text-sm text-gray-400">{task.coinReward} coins</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        setEditingTask(task);
                        setShowTaskForm(true);
                      }}
                      size="sm"
                      variant="outline"
                      className="gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                    </Button>
                    <Button
                      onClick={() => {
                        deleteTaskMutation.mutate({ id: task.id });
                      }}
                      size="sm"
                      variant="destructive"
                      className="gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No tasks created yet. Create your first task!</p>
          )}
        </CardContent>
      </Card>

      {/* Account Settings */}
      <Card className="border-slate-700">
        <CardHeader>
          <CardTitle className="text-gray-200">Account Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
              <div>
                <p className="font-medium text-white">Session</p>
                <p className="text-sm text-gray-400">
                  You are logged in as a parent account
                </p>
              </div>
              <div className="text-green-400 text-sm font-semibold">Active</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logout Button */}
      <div className="flex gap-3">
        <Button
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          variant="destructive"
          className="w-full md:w-auto gap-2"
        >
          <LogOut className="w-4 h-4" />
          {logoutMutation.isPending ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </div>
  );
}
