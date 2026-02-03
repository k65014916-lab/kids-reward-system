import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Trash2, Edit3, Users, AlertCircle } from "lucide-react";

export function UserManagementPanel() {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [newParentId, setNewParentId] = useState<number | null>(null);

  const { data: allUsers } = trpc.admin.listAllUsers.useQuery();
  const { data: allChildren } = trpc.admin.getSystemStats.useQuery();
  const { data: parents } = trpc.parent.list.useQuery();
  const utils = trpc.useUtils();

  const removeRoleMutation = trpc.admin.removeRole.useMutation({
    onSuccess: () => {
      toast.success("Role removed successfully!");
      utils.admin.listAllUsers.invalidate();
      utils.admin.getSystemStats.invalidate();
      setSelectedUserId(null);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const reassignRoleMutation = trpc.admin.reassignRole.useMutation({
    onSuccess: () => {
      toast.success("Role reassigned successfully!");
      utils.admin.listAllUsers.invalidate();
      utils.admin.getSystemStats.invalidate();
      setSelectedUserId(null);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const reassignChildMutation = trpc.admin.reassignChild.useMutation({
    onSuccess: () => {
      toast.success("Child reassigned successfully!");
      utils.admin.getSystemStats.invalidate();
      utils.child.list.invalidate();
      setSelectedChildId(null);
      setNewParentId(null);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const selectedUser = allUsers?.find(u => u.id === selectedUserId);

  return (
    <div className="space-y-6">
      {/* Remove Role Section */}
      <Card className="pixel-border border-red-500/30 bg-red-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-400">
            <Trash2 className="w-5 h-5" />
            REMOVE ROLE
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Remove a user's role and return them to undefined status. All relationships will be cleared.
          </p>
          <div>
            <Label htmlFor="remove-user">Select User</Label>
            <Select value={selectedUserId?.toString() || ""} onValueChange={(v) => setSelectedUserId(Number(v))}>
              <SelectTrigger id="remove-user" className="mt-1">
                <SelectValue placeholder="Choose a user..." />
              </SelectTrigger>
              <SelectContent>
                {allUsers?.filter(u => u.status !== 'undefined').map((user: any) => (
                  <SelectItem key={user.id} value={user.id.toString()}>
                    {user.name} ({user.status})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {selectedUser && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded p-3">
              <p className="text-sm font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Warning: This will remove all relationships for {selectedUser.name}
              </p>
            </div>
          )}
          <Button
            onClick={() => {
              if (!selectedUserId) {
                toast.error("Please select a user");
                return;
              }
              removeRoleMutation.mutate({ userId: selectedUserId });
            }}
            disabled={!selectedUserId || removeRoleMutation.isPending}
            className="w-full bg-red-600 hover:bg-red-700"
          >
            {removeRoleMutation.isPending ? "REMOVING..." : "REMOVE ROLE"}
          </Button>
        </CardContent>
      </Card>

      {/* Reassign Role Section */}
      <Card className="pixel-border border-blue-500/30 bg-blue-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-400">
            <Edit3 className="w-5 h-5" />
            REASSIGN ROLE
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Change a user's role from parent to child or vice versa.
          </p>
          <div className="space-y-3">
            <div>
              <Label htmlFor="reassign-user">Select User</Label>
              <Select value={selectedUserId?.toString() || ""} onValueChange={(v) => setSelectedUserId(Number(v))}>
                <SelectTrigger id="reassign-user" className="mt-1">
                  <SelectValue placeholder="Choose a user..." />
                </SelectTrigger>
                <SelectContent>
                  {allUsers?.filter(u => u.status !== 'undefined').map((user: any) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.name} ({user.status})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedUser && (
              <div>
                <Label>Current Role: <span className="text-primary font-bold">{selectedUser.status}</span></Label>
                <Label htmlFor="new-role" className="mt-3 block">New Role</Label>
                <Select defaultValue={selectedUser.status === 'parent' ? 'child' : 'parent'}>
                  <SelectTrigger id="new-role" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="parent">PARENT</SelectItem>
                    <SelectItem value="child">CHILD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <Button
            onClick={() => {
              if (!selectedUserId) {
                toast.error("Please select a user");
                return;
              }
              const newRole = selectedUser?.status === 'parent' ? 'child' : 'parent';
              reassignRoleMutation.mutate({ userId: selectedUserId, newStatus: newRole as 'parent' | 'child' });
            }}
            disabled={!selectedUserId || reassignRoleMutation.isPending}
            className="w-full pixel-button"
          >
            {reassignRoleMutation.isPending ? "REASSIGNING..." : "REASSIGN ROLE"}
          </Button>
        </CardContent>
      </Card>

      {/* Reassign Child Section */}
      <Card className="pixel-border border-purple-500/30 bg-purple-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-400">
            <Users className="w-5 h-5" />
            REASSIGN CHILD
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Move a child from one parent to another.
          </p>
          <div className="space-y-3">
            <div>
              <Label htmlFor="select-child">Select Child</Label>
              <Select value={selectedChildId?.toString() || ""} onValueChange={(v) => setSelectedChildId(Number(v))}>
                <SelectTrigger id="select-child" className="mt-1">
                  <SelectValue placeholder="Choose a child..." />
                </SelectTrigger>
                <SelectContent>
                  {/* Note: This would need a proper getAllChildren endpoint */}
                  <SelectItem value="1">Example Child 1</SelectItem>
                  <SelectItem value="2">Example Child 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="select-new-parent">Select New Parent</Label>
              <Select value={newParentId?.toString() || ""} onValueChange={(v) => setNewParentId(Number(v))}>
                <SelectTrigger id="select-new-parent" className="mt-1">
                  <SelectValue placeholder="Choose a parent..." />
                </SelectTrigger>
                <SelectContent>
                  {parents?.map((parent: any) => (
                    <SelectItem key={parent.id} value={parent.id.toString()}>
                      {parent.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            onClick={() => {
              if (!selectedChildId || !newParentId) {
                toast.error("Please select both child and parent");
                return;
              }
              reassignChildMutation.mutate({ childId: selectedChildId, newParentId });
            }}
            disabled={!selectedChildId || !newParentId || reassignChildMutation.isPending}
            className="w-full pixel-button"
          >
            {reassignChildMutation.isPending ? "REASSIGNING..." : "REASSIGN CHILD"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
