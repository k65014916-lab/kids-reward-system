import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, BarChart3, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";

export function AdminManagement() {
  const utils = trpc.useUtils();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<"parent" | "child">("parent");
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [selectedChildId, setSelectedChildId] = useState<string>("");

  // Get all users
  const { data: users } = trpc.admin.getAllUsers.useQuery();

  // Get system statistics
  const { data: stats } = trpc.admin.getSystemStats.useQuery();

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

  const linkChildMutation = trpc.admin.linkChild.useMutation({
    onSuccess: () => {
      toast.success("Child linked to parent successfully!");
      utils.admin.getAllUsers.invalidate();
      utils.admin.getSystemStats.invalidate();
      setSelectedParentId("");
      setSelectedChildId("");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleAssignRole = () => {
    if (!selectedUserId) {
      toast.error("Please select a user");
      return;
    }
    assignRoleMutation.mutate({
      userId: selectedUserId,
      status: selectedRole,
    });
  };

  const handleLinkChild = () => {
    if (!selectedParentId || !selectedChildId) {
      toast.error("Please select both parent and child");
      return;
    }
    linkChildMutation.mutate({
      parentId: parseInt(selectedParentId),
      childId: parseInt(selectedChildId),
    });
  };

  const undefinedUsers = users?.filter((u: any) => !u.status || u.status === "undefined" || u.status === null) || [];
  const parentUsers = users?.filter((u: any) => u.status === "parent") || [];
  const childUsers = users?.filter((u: any) => u.status === "child") || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2 mb-4">
          <Shield className="w-6 h-6" />
          👑 ADMIN PANEL
        </h2>
        <p className="text-muted-foreground">System administration and user management</p>
      </div>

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
              {undefinedUsers.length} pending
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
            {undefinedUsers.map((user: any) => (
              <div key={user.id} className="flex items-center justify-between p-3 border border-border rounded">
                <div>
                  <p className="font-semibold">{user.username || user.name || "Unknown"}</p>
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
                    {assignRoleMutation.isPending ? "Assigning..." : "Assign"}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Link Child to Parent */}
      {parentUsers.length > 0 && childUsers.length > 0 && (
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="text-lg">🔗 Link Child to Parent</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Parent</label>
                <Select value={selectedParentId} onValueChange={setSelectedParentId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose parent..." />
                  </SelectTrigger>
                  <SelectContent>
                    {parentUsers.map((user: any) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.username || user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Select Child</label>
                <Select value={selectedChildId} onValueChange={setSelectedChildId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose child..." />
                  </SelectTrigger>
                  <SelectContent>
                    {childUsers.map((user: any) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.username || user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={handleLinkChild} disabled={linkChildMutation.isPending} className="w-full">
              {linkChildMutation.isPending ? "Linking..." : "Link Child to Parent"}
            </Button>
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
              parentUsers.map((user: any) => (
                <div key={user.id} className="p-2 border border-border rounded text-sm">
                  <p className="font-semibold">{user.username || user.name}</p>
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
              childUsers.map((user: any) => (
                <div key={user.id} className="p-2 border border-border rounded text-sm">
                  <p className="font-semibold">{user.username || user.name}</p>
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
    </div>
  );
}
