import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, LogOut, Mail, Coins, TrendingUp, Plus, Edit2, Trash2, Gift, CheckSquare } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation } from "wouter";
import { ChatBox } from "@/components/ChatBox";
import { useAuth } from "@/_core/hooks/useAuth";
import { RewardForm } from "@/components/RewardForm";
import { TaskForm } from "@/components/TaskForm";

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
  const [activeTab, setActiveTab] = useState<"profile" | "rewards" | "tasks" | "chat">("profile");

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      navigate("/");
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header with Profile Info */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-green-400">PARENT PROFILE</h1>
            <Button
              onClick={handleLogout}
              variant="destructive"
              size="sm"
              className="gap-2"
            >
              <LogOut size={16} />
              LOGOUT
            </Button>
          </div>

          {/* Profile Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card className="border-green-500/20 bg-gradient-to-br from-slate-800 to-slate-900">
              <CardContent className="pt-4">
                <div className="text-xs text-gray-400 mb-1">NAME</div>
                <div className="text-lg font-bold text-green-400">{parentProfile?.name || "N/A"}</div>
              </CardContent>
            </Card>

            <Card className="border-cyan-500/20 bg-gradient-to-br from-slate-800 to-slate-900">
              <CardContent className="pt-4">
                <div className="text-xs text-gray-400 mb-1">EMAIL</div>
                <div className="text-sm font-bold text-cyan-400 truncate">{parentProfile?.email || "N/A"}</div>
              </CardContent>
            </Card>

            <Card className="border-yellow-500/20 bg-gradient-to-br from-slate-800 to-slate-900">
              <CardContent className="pt-4">
                <div className="text-xs text-gray-400 mb-1">COINS</div>
                <div className="text-lg font-bold text-yellow-400">{parentProfile?.coinBalance || 0}</div>
              </CardContent>
            </Card>

            <Card className="border-purple-500/20 bg-gradient-to-br from-slate-800 to-slate-900">
              <CardContent className="pt-4">
                <div className="text-xs text-gray-400 mb-1">CHILDREN</div>
                <div className="text-lg font-bold text-purple-400">{childrenList?.length || 0}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { id: "profile", label: "👤 PROFILE", icon: "👤" },
            { id: "rewards", label: "🎁 REWARDS", icon: "🎁" },
            { id: "tasks", label: "✅ TASKS", icon: "✅" },
            { id: "chat", label: "💬 CHAT", icon: "💬" },
          ].map((tab) => (
            <Button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              variant={activeTab === tab.id ? "default" : "outline"}
              className={`gap-2 ${
                activeTab === tab.id
                  ? "bg-green-500 text-black hover:bg-green-600"
                  : "border-green-500/30 text-green-400 hover:bg-green-500/10"
              }`}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {/* Content Area */}
        <div className="space-y-6">
          {/* PROFILE TAB */}
          {activeTab === "profile" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-green-400">PROFILE SETTINGS</h2>
              </div>
              <Card className="border-green-500/20 bg-gradient-to-r from-slate-900 to-slate-800">
                <CardContent className="pt-6">
                  <p className="text-gray-300">Profile settings coming soon...</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* REWARDS TAB */}
          {activeTab === "rewards" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-purple-400">MANAGE REWARDS</h2>
                <Button
                  onClick={() => setShowRewardForm(true)}
                  className="gap-2 bg-green-500 hover:bg-green-600 text-black font-bold"
                >
                  <Plus size={18} />
                  NEW REWARD
                </Button>
              </div>

              {showRewardForm && (
                <Card className="border-purple-500/20 bg-gradient-to-r from-purple-900/20 to-blue-900/20">
                  <CardContent className="pt-6">
                    <RewardForm
                      onSuccess={() => {
                        refetchRewards();
                        setShowRewardForm(false);
                      }}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Rewards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rewards?.map((reward) => (
                  <Card
                    key={reward.id}
                    className="border-purple-500/20 bg-gradient-to-br from-purple-900/30 to-blue-900/30 hover:border-purple-500/40 transition"
                  >
                    <CardContent className="pt-4">
                      {reward.imageUrl && (
                        <img
                          src={reward.imageUrl}
                          alt={reward.title}
                          className="w-full h-32 object-cover rounded mb-3"
                        />
                      )}
                      <h3 className="font-bold text-purple-300 mb-1">{reward.title}</h3>
                      <p className="text-xs text-gray-400 mb-2">{reward.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-yellow-400 font-bold">{reward.coinPrice} 🪙</span>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" className="text-blue-400 hover:bg-blue-500/20">
                            <Edit2 size={14} />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-red-400 hover:bg-red-500/20">
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === "tasks" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-cyan-400">MANAGE TASKS</h2>
                <Button
                  onClick={() => setShowTaskForm(true)}
                  className="gap-2 bg-green-500 hover:bg-green-600 text-black font-bold"
                >
                  <Plus size={18} />
                  NEW TASK
                </Button>
              </div>

              {showTaskForm && (
                <Card className="border-cyan-500/20 bg-gradient-to-r from-slate-900 to-slate-800">
                  <CardContent className="pt-6">
                    <TaskForm
                      onSuccess={() => {
                        refetchTasks();
                        setShowTaskForm(false);
                      }}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Tasks Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tasks?.map((task) => (
                  <Card
                    key={task.id}
                    className="border-cyan-500/20 bg-gradient-to-br from-slate-800 to-slate-900 hover:border-cyan-500/40 transition"
                  >
                    <CardContent className="pt-4">
                      {task.imageUrl && (
                        <img
                          src={task.imageUrl}
                          alt={task.title}
                          className="w-full h-32 object-cover rounded mb-3"
                        />
                      )}
                      <h3 className="font-bold text-cyan-300 mb-1">{task.title}</h3>
                      <p className="text-xs text-gray-400 mb-2">{task.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-yellow-400 font-bold">{task.coinReward} 🪙</span>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" className="text-blue-400 hover:bg-blue-500/20">
                            <Edit2 size={14} />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-red-400 hover:bg-red-500/20">
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* CHAT TAB */}
          {activeTab === "chat" && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-blue-400">CHAT WITH CHILDREN</h2>
              <ChatBox childId={childrenList?.[0]?.id || 0} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
