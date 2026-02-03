import React, { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface User {
  id: number;
  name: string | null;
  email: string | null;
  role: 'admin' | 'user';
  status: 'undefined' | 'parent' | 'child' | null;
  family: {
    parentId: number | null;
    parentName: string | null;
    childId: number | null;
    childName: string | null;
    children: Array<{ id: number; name: string }>;
  };
}

interface UserEditModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
}

export default function UserEditModal({ user, isOpen, onClose }: UserEditModalProps) {
  const [newStatus, setNewStatus] = useState<'undefined' | 'parent' | 'child' | null>(user.status);
  const [selectedParentId, setSelectedParentId] = useState<string>(
    user.family.parentId ? String(user.family.parentId) : ''
  );
  const [isLoading, setIsLoading] = useState(false);

  const { data: allUsers } = trpc.admin.listUsersWithFamily.useQuery();
  const { data: allChildren } = trpc.admin.getAllChildren.useQuery();
  const utils = trpc.useUtils();

  // Get list of parents for dropdown
  const parents = useMemo(() => {
    return allUsers?.filter((u: any) => u.status === 'parent') || [];
  }, [allUsers]);

  const updateUserStatusMutation = trpc.admin.updateUserStatus.useMutation();
  const reassignRoleMutation = trpc.admin.reassignRole.useMutation();
  const linkChildToParentDirectMutation = trpc.admin.linkChildToParentDirect.useMutation();
  const removeRoleMutation = trpc.admin.removeRole.useMutation();

  const handleUpdateStatus = async () => {
    if (!newStatus || newStatus === user.status) {
      toast.error('No changes to save');
      return;
    }

    setIsLoading(true);
    try {
      if (newStatus === 'undefined') {
        // Remove role
        await removeRoleMutation.mutateAsync({ userId: user.id });
        toast.success('Role removed successfully');
      } else if (user.status === 'undefined') {
        // Assign new role
        await reassignRoleMutation.mutateAsync({
          userId: user.id,
          newStatus: newStatus as 'parent' | 'child',
        });
        toast.success(`Role assigned: ${newStatus}`);
      } else {
        // Change role
        await reassignRoleMutation.mutateAsync({
          userId: user.id,
          newStatus: newStatus as 'parent' | 'child',
        });
        toast.success(`Role changed to ${newStatus}`);
      }

      await utils.admin.listUsersWithFamily.invalidate();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkToParent = async () => {
    if (!selectedParentId) {
      toast.error('Please select a parent');
      return;
    }

    if (newStatus !== 'child') {
      toast.error('Only children can be linked to parents');
      return;
    }

    setIsLoading(true);
    try {
      // First ensure user is a child
      if (user.status !== 'child') {
        await reassignRoleMutation.mutateAsync({
          userId: user.id,
          newStatus: 'child',
        });
      }

      // Get the child profile
      const userChild = allChildren?.find((c: any) => c.userId === user.id);

      if (!userChild) {
        toast.error('Child profile not found. Please refresh and try again.');
        return;
      }

      // Link to parent
      await linkChildToParentDirectMutation.mutateAsync({
        parentId: parseInt(selectedParentId),
        childId: userChild.id,
      });

      toast.success('Child linked to parent successfully');
      await utils.admin.listUsersWithFamily.invalidate();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to link child to parent');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit User: {user.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current Status */}
          <div>
            <label className="text-sm font-semibold">Current Status</label>
            <p className="text-sm text-gray-600">
              {user.status === 'parent' ? 'Parent' : user.status === 'child' ? 'Child' : 'Undefined'}
            </p>
          </div>

          {/* Change Status */}
          <div>
            <label className="text-sm font-semibold mb-2 block">Change Status To</label>
            <Select value={newStatus || 'undefined'} onValueChange={(val) => setNewStatus(val as any)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="undefined">Undefined (No Role)</SelectItem>
                <SelectItem value="parent">Parent</SelectItem>
                <SelectItem value="child">Child</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Link to Parent (if child) */}
          {newStatus === 'child' && (
            <div>
              <label className="text-sm font-semibold mb-2 block">Link to Parent</label>
              <Select value={selectedParentId} onValueChange={setSelectedParentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a parent..." />
                </SelectTrigger>
                <SelectContent>
                  {parents.map((parent) => (
                    <SelectItem key={parent.id} value={String(parent.id)}>
                      {parent.name || 'Unknown'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Current Family Info */}
          {user.status !== 'undefined' && (
            <div className="bg-gray-50 p-3 rounded text-sm">
              <p className="font-semibold mb-1">Current Family:</p>
              {user.status === 'parent' && user.family.children.length > 0 && (
                <p>Children: {user.family.children.map(c => c.name).join(', ')}</p>
              )}
              {user.status === 'child' && user.family.parentName && (
                <p>Parent: {user.family.parentName}</p>
              )}
              {user.status === 'child' && !user.family.parentName && (
                <p className="text-gray-500">Not linked to any parent</p>
              )}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 pt-4">
            <Button
              onClick={handleUpdateStatus}
              disabled={isLoading || newStatus === user.status}
              className="flex-1"
            >
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Update Status
            </Button>
            {newStatus === 'child' && selectedParentId && (
              <Button
                onClick={handleLinkToParent}
                disabled={isLoading}
                variant="secondary"
                className="flex-1"
              >
                {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Link to Parent
              </Button>
            )}
          </div>

          <Button onClick={onClose} variant="outline" className="w-full">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
