import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { User, AlertCircle, Settings } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Redirect } from "wouter";
import ParentProfile from "./ParentProfile";
import ParentDashboard from "./ParentDashboard";
import { RewardsManagement } from "./RewardsManagement";
import { RewardVerification } from "./RewardVerification";
import { TasksManagement } from "./TasksManagement";
import ChildProfile from "./ChildProfile";
import AdminDashboard from "./AdminDashboard";

/**
 * ProfileRouter - Full management panel for both parents and children
 * Shows different tabs based on user status
 */
export default function ProfileRouter() {
  const { user, loading } = useAuth();
  const { data: ownerInfo, isLoading: ownerLoading } = trpc.system.getOwnerInfo.useQuery(undefined, {
    enabled: !!user,
  });
  const [activeTab, setActiveTab] = useState("dashboard");
  const isOwner = ownerInfo?.isOwner ?? false;
  
  console.log('🔵 ProfileRouter activeTab:', activeTab);
  console.log('🔵 TasksManagement imported:', TasksManagement);

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <Card className="pixel-border text-center py-12">
          <CardContent>
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-destructive">Not authenticated</p>
            <p className="text-sm text-muted-foreground mt-2">
              Please log in to view your profile.
            </p>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  // Parent panel with tabs
  if (user.status === "parent") {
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
                <SelectItem value="dashboard">📊 DASHBOARD</SelectItem>
                <SelectItem value="profile">👤 PROFILE</SelectItem>
                <SelectItem value="rewards">🎁 REWARDS</SelectItem>
                <SelectItem value="tasks">✓ TASKS</SelectItem>
                <SelectItem value="verify">✔️ VERIFY</SelectItem>
                {isOwner && <SelectItem value="settings">⚙️ SETTINGS</SelectItem>}
                {isOwner && <SelectItem value="coins">💰 COINS</SelectItem>}
                {isOwner && <SelectItem value="admin">👨‍💼 ADMIN</SelectItem>}
              </SelectContent>
            </Select>
          </div>

          {/* Desktop Tabs - Sticky */}
          <div className="hidden md:flex flex-shrink-0 sticky top-0 z-50 bg-background border-b border-border overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-7">
                <TabsTrigger value="dashboard" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">DASHBOARD</TabsTrigger>
                <TabsTrigger value="profile" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">PROFILE</TabsTrigger>
                <TabsTrigger value="rewards" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">REWARDS</TabsTrigger>
                <TabsTrigger value="tasks" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">TASKS</TabsTrigger>
                <TabsTrigger value="verify" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">VERIFY</TabsTrigger>
                {isOwner && <TabsTrigger value="settings" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">SETTINGS</TabsTrigger>}
                {isOwner && <TabsTrigger value="coins" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">COINS</TabsTrigger>}
                {isOwner && <TabsTrigger value="admin" className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-2">ADMIN</TabsTrigger>}
              </TabsList>
            </Tabs>
          </div>

          {/* Content - Scrollable with TabsContent */}
          <div className="flex-1 md:overflow-y-auto">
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
                <TasksManagement />
              </TabsContent>
              <TabsContent value="verify" className="space-y-6 p-4 md:p-8 m-0">
                <RewardVerification />
              </TabsContent>
              {isOwner && (
                <TabsContent value="settings" className="space-y-6 p-4 md:p-8 m-0">
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">Settings panel coming soon</p>
                  </div>
                </TabsContent>
              )}
              {isOwner && (
                <TabsContent value="coins" className="space-y-6 p-4 md:p-8 m-0">
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">Coins management coming soon</p>
                  </div>
                </TabsContent>
              )}
              {isOwner && (
                <TabsContent value="admin" className="space-y-6 p-4 md:p-8 m-0">
                  <AdminDashboard />
                </TabsContent>
              )}
            </Tabs>
          </div>
        </div>
      </Layout>
    );
  }

  // Child profile - redirect to /child panel
  if (user.status === "child") {
    return <Redirect to="/child" />;
  }

  // User status is undefined
  return (
    <Layout>
      <Card className="pixel-border text-center py-12">
        <CardContent>
          <User className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <p className="text-destructive">Profile not available</p>
          <p className="text-sm text-muted-foreground mt-2">
            Your account role has not been assigned yet. Please contact an administrator.
          </p>
        </CardContent>
      </Card>
    </Layout>
  );
}



// Coins Management Component
function CoinsManagement() {
  const { data: parent } = trpc.parent.getProfile.useQuery();

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg md:text-xl text-primary">💰 COINS</h2>
      </div>
      <Card className="pixel-border">
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">Your Coin Balance</p>
            <p className="text-4xl font-bold text-primary">{parent?.coinBalance || 0}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}



// Settings Management Component
function SettingsManagement() {
  const { logout } = useAuth();

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg md:text-xl text-primary">⚙️ SETTINGS</h2>
      </div>
      <Card className="pixel-border">
        <CardContent className="pt-6">
          <button
            onClick={logout}
            className="w-full px-4 py-2 bg-destructive text-destructive-foreground rounded hover:bg-destructive/90 transition-colors"
          >
            Log Out
          </button>
        </CardContent>
      </Card>
    </div>
  );
}

// Admin Management Component
function AdminManagement() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg md:text-xl text-primary">👨‍💼 ADMIN</h2>
      </div>
      <Card className="pixel-border">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">Admin panel coming soon</p>
        </CardContent>
      </Card>
    </div>
  );
}
