import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Settings, BarChart3, TrendingUp } from "lucide-react";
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

export default function CommandCenter() {
  const utils = trpc.useUtils();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<"parent" | "child">("parent");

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

        <Tabs defaultValue="admin" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="admin">Admin Panel</TabsTrigger>
            <TabsTrigger value="children">Manage Children</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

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
                      <div key={user.id} className="p-2 border border-border rounded text-sm">
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                        <Badge className="mt-2" variant="outline">
                          Child
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Manage Children Tab */}
          <TabsContent value="children" className="space-y-6">
            <Card className="pixel-border">
              <CardHeader>
                <CardTitle className="text-lg">🔗 UNLINK CHILD FROM PARENT</CardTitle>
                <p className="text-xs text-muted-foreground">Remove parent-child relationship. Child will remain in system.</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {!users || users.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No users to manage</p>
                ) : (
                  <div className="space-y-3">
                    {users.filter(u => u.status === 'child').map((user) => {
                      return (
                        <div key={user.id} className="p-4 border border-border rounded flex items-center justify-between">
                          <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-xs text-muted-foreground">Email: {user.email}</p>
                          </div>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              if (confirm(`Are you sure you want to unlink "${user.name}" from their parent? The child will remain in the system.`)) {
                                toast.info("Note: Child unlinking requires child profile ID. This feature needs to be updated to fetch child profiles.");
                              }
                            }}
                            disabled={unlinkChildMutation.isPending}
                          >
                            Unlink
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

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
        </Tabs>
      </div>
    </Layout>
  );
}
