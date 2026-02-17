import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Settings, BarChart3, TrendingUp, AlertCircle } from "lucide-react";
import Layout from "@/components/Layout";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect, useLayoutEffect, useState } from "react";

export default function CommandCenter() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<"parent" | "child">("parent");

  // Prevent browser scroll restoration and scroll to top
  useLayoutEffect(() => {
    // Prevent browser from restoring scroll position
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    // Scroll to top immediately
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  // Prevent scroll after initial render and on tab changes
  useEffect(() => {
    const handleScroll = (e: Event) => {
      // Prevent any scroll down
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
    };
    
    // Add scroll listener immediately
    window.addEventListener('scroll', handleScroll, { passive: false });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Redirect non-admins to appropriate panel
  if (!loading && user) {
    if (user.role !== 'admin') {
      if (user.status === 'parent') {
        setLocation('/profile');
        return null;
      } else if (user.status === 'child') {
        setLocation('/profile');
        return null;
      }
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </Layout>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <Layout>
        <Card className="pixel-border text-center py-12">
          <CardContent>
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-destructive" />
            <p className="text-destructive font-bold">Access Denied</p>
            <p className="text-sm text-muted-foreground mt-2">
              Only admins can access the Command Center.
            </p>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  // Get all users
  const { data: users } = trpc.admin.getAllUsers.useQuery();

  // Get system statistics
  const { data: stats } = trpc.admin.getSystemStats.useQuery();

  // Get all children profiles - using admin endpoint instead
  // const { data: allChildren } = trpc.child.getAllChildren.useQuery();

  const assignRoleMutation = trpc.admin.assignUserRole.useMutation({
    onSuccess: () => {
      toast.success("Role assigned successfully!");
      utils.admin.getAllUsers.invalidate();
      utils.admin.getSystemStats.invalidate();
      setSelectedUserId(null);
      setSelectedRole("parent");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const unlinkChildMutation = trpc.admin.unlinkChild.useMutation({
    onSuccess: () => {
      toast.success("Child unlinked successfully!");
      utils.admin.getAllUsers.invalidate();
      utils.admin.getSystemStats.invalidate();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const undefinedUsers = users?.filter(u => u.status === "undefined") || [];
  const parentUsers = users?.filter(u => u.status === "parent") || [];
  const childUsers = users?.filter(u => u.status === "child") || [];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary">⚙️ COMMAND CENTER</h1>
            <p className="text-muted-foreground">System administration and control</p>
          </div>
        </div>

        <Tabs defaultValue="settings" className="w-full" onValueChange={() => {
          // Prevent focus from scrolling and scroll to top
          window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }}>
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="loot">Loot</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="verify">Verify</TabsTrigger>
            <TabsTrigger value="coins">Coins</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card className="pixel-border">
              <CardHeader>
                <CardTitle className="text-lg">⚙️ SYSTEM SETTINGS</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-border rounded">
                  <p className="text-sm text-muted-foreground">Settings coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admin Panel Tab */}
          <TabsContent value="admin" className="space-y-6">
            {/* System Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="pixel-border">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Total Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">{stats?.totalUsers || 0}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {undefinedUsers.length} pending assignment
                  </p>
                </CardContent>
              </Card>

              <Card className="pixel-border">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Parents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-blue-400">{stats?.totalParents || 0}</p>
                </CardContent>
              </Card>

              <Card className="pixel-border">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Children
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-400">{stats?.totalChildren || 0}</p>
                </CardContent>
              </Card>

              <Card className="pixel-border">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    💰 Total Coins
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-yellow-400">{stats?.totalCoins || 0}</p>
                </CardContent>
              </Card>
            </div>

            {/* Pending User Assignments */}
            {undefinedUsers.length > 0 && (
              <Card className="pixel-border border-yellow-500/50 bg-yellow-500/5">
                <CardHeader>
                  <CardTitle className="text-lg">⚠️ PENDING ROLE ASSIGNMENTS</CardTitle>
                  <p className="text-xs text-muted-foreground">{undefinedUsers.length} users waiting for role assignment</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {undefinedUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 border border-border rounded">
                      <div>
                        <p className="font-semibold">{user.name || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                      <div className="flex gap-2 items-center">
                        <Select
                          value={selectedUserId === user.id ? selectedRole : ""}
                          onValueChange={(value) => {
                            setSelectedUserId(user.id);
                            setSelectedRole(value as "parent" | "child");
                          }}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="parent">Parent</SelectItem>
                            <SelectItem value="child">Child</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          size="sm"
                          onClick={() => {
                            if (selectedUserId === user.id) {
                              assignRoleMutation.mutate({
                                userId: user.id,
                                status: selectedRole,
                              });
                            }
                          }}
                          disabled={selectedUserId !== user.id || assignRoleMutation.isPending}
                        >
                          Assign
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* All Users List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Parents */}
              <Card className="pixel-border">
                <CardHeader>
                  <CardTitle className="text-lg">👨‍👩‍👧 Parents ({parentUsers.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {parentUsers.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No parents yet</p>
                  ) : (
                    parentUsers.map((user) => (
                      <div key={user.id} className="p-2 border border-border rounded text-sm">
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                        <Badge className="mt-2" variant="outline">
                          {user.role === "admin" ? "Admin" : "Parent"}
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Children */}
              <Card className="pixel-border">
                <CardHeader>
                  <CardTitle className="text-lg">👶 Children ({childUsers.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {childUsers.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No children yet</p>
                  ) : (
                    childUsers.map((user) => (
                      <div key={user.id} className="p-2 border border-border rounded text-sm flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-semibold">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                          <Badge className="mt-2" variant="outline">
                            Child
                          </Badge>
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            if (confirm(`Are you sure you want to unlink "${user.name}" from their parent? The child will remain in the system.`)) {
                              unlinkChildMutation.mutate({ childId: user.id });
                            }
                          }}
                          disabled={unlinkChildMutation.isPending}
                          className="ml-2"
                        >
                          Unlink
                        </Button>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Loot Tab */}
          <TabsContent value="loot" className="space-y-6">
            <Card className="pixel-border">
              <CardHeader>
                <CardTitle className="text-lg">🎁 LOOT MANAGEMENT</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-border rounded">
                  <p className="text-sm text-muted-foreground">Loot management coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tasks Tab */}
          <TabsContent value="tasks" className="space-y-6">
            <Card className="pixel-border">
              <CardHeader>
                <CardTitle className="text-lg">✓ TASKS MANAGEMENT</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-border rounded">
                  <p className="text-sm text-muted-foreground">Tasks management coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Verify Tab */}
          <TabsContent value="verify" className="space-y-6">
            <Card className="pixel-border">
              <CardHeader>
                <CardTitle className="text-lg">✔️ VERIFICATION</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-border rounded">
                  <p className="text-sm text-muted-foreground">Verification management coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Coins Tab */}
          <TabsContent value="coins" className="space-y-6">
            <Card className="pixel-border">
              <CardHeader>
                <CardTitle className="text-lg">💰 COINS MANAGEMENT</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-border rounded">
                  <p className="text-sm text-muted-foreground">Coins management coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <Card className="pixel-border">
              <CardHeader>
                <CardTitle className="text-lg">📊 DASHBOARD</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-border rounded">
                  <p className="text-sm text-muted-foreground">Dashboard coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card className="pixel-border">
              <CardHeader>
                <CardTitle className="text-lg">👤 PROFILE</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-border rounded">
                  <p className="text-sm text-muted-foreground">Profile management coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
