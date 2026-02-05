import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Shield, TrendingUp, BarChart3 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AdminManagement() {
  const { data: users } = trpc.admin.getAllUsers.useQuery();
  const { data: stats } = trpc.admin.getSystemStats.useQuery();
  const utils = trpc.useUtils();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<"parent" | "child">("parent");
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [selectedChildId, setSelectedChildId] = useState<string>("");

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

  const handleAssignRole = () => {
    if (!selectedUserId) {
      toast.error("Please select a user");
      return;
    }
    assignRoleMutation.mutate({
      userId: selectedUserId,
      status: selectedRole === "parent" ? "parent" : "child",
    });
  };

  const linkChildMutation = trpc.admin.linkChild.useMutation({
    onSuccess: () => {
      toast.success("Child linked successfully!");
      utils.admin.getAllUsers.invalidate();
      utils.child.list.invalidate();
      setSelectedParentId("");
      setSelectedChildId("");
    },
    onError: (error: any) => toast.error(error.message),
  });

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
            <CardTitle className="text-sm">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-yellow-500">{undefinedUsers.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Assign Role */}
      <Card className="pixel-border overflow-visible">
        <CardHeader>
          <CardTitle className="text-sm">Assign Role to User</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 overflow-visible">
          <div className="space-y-2 relative z-50">
            <label className="text-sm font-medium">Select User</label>
            <Select value={selectedUserId?.toString() || ""} onValueChange={(val) => setSelectedUserId(parseInt(val))}>
              <SelectTrigger>
                <SelectValue placeholder="Choose user..." />
              </SelectTrigger>
              <SelectContent className="z-[9999] fixed">
                {undefinedUsers.map((user: any) => (
                  <SelectItem key={user.id} value={user.id.toString()}>
                    {user.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 relative z-50">
            <label className="text-sm font-medium">Role</label>
            <Select value={selectedRole} onValueChange={(val: any) => setSelectedRole(val)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[9999] fixed">
                <SelectItem value="parent">Parent</SelectItem>
                <SelectItem value="child">Child</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleAssignRole} disabled={assignRoleMutation.isPending} className="w-full">
            {assignRoleMutation.isPending ? "Assigning..." : "Assign Role"}
          </Button>
        </CardContent>
      </Card>

      {/* Link Child to Parent */}
      <Card className="pixel-border overflow-visible">
        <CardHeader>
          <CardTitle className="text-sm">Link Child to Parent</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 overflow-visible">
          <div className="space-y-2 relative z-50">
            <label className="text-sm font-medium">Select Parent</label>
            <Select value={selectedParentId} onValueChange={setSelectedParentId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose parent..." />
              </SelectTrigger>
              <SelectContent className="z-[9999] fixed">
                {parentUsers.map((user: any) => (
                  <SelectItem key={user.id} value={user.id.toString()}>
                    {user.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 relative z-50">
            <label className="text-sm font-medium">Select Child</label>
            <Select value={selectedChildId} onValueChange={setSelectedChildId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose child..." />
              </SelectTrigger>
              <SelectContent className="z-[9999] fixed">
                {childUsers.map((user: any) => (
                  <SelectItem key={user.id} value={user.id.toString()}>
                    {user.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleLinkChild} disabled={linkChildMutation.isPending} className="w-full">
            {linkChildMutation.isPending ? "Linking..." : "Link Child to Parent"}
          </Button>
        </CardContent>
      </Card>

      {/* Users List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="text-sm">Parents ({parentUsers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {parentUsers.map((user: any) => (
                <div key={user.id} className="p-2 bg-background rounded border border-border">
                  <p className="font-medium text-sm">{user.username}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="text-sm">Children ({childUsers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {childUsers.map((user: any) => (
                <div key={user.id} className="p-2 bg-background rounded border border-border">
                  <p className="font-medium text-sm">{user.username}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
