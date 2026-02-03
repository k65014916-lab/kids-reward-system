import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import UserEditModal from './UserEditModal';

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

export default function UnifiedUserManagementPanel() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: users, isLoading, refetch } = trpc.admin.listUsersWithFamily.useQuery();

  const filteredUsers = users?.filter(user =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getRoleDisplay = (role: string) => {
    return role === 'admin' ? 'Admin' : 'User';
  };

  const getStatusDisplay = (status: string | null) => {
    if (status === 'parent') return 'Parent';
    if (status === 'child') return 'Child';
    return 'Undefined';
  };

  const getStatusColor = (status: string | null) => {
    if (status === 'parent') return 'bg-blue-100 text-blue-800';
    if (status === 'child') return 'bg-green-100 text-green-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getRoleColor = (role: string) => {
    return role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800';
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setSelectedUser(null);
    refetch();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-3 py-2 border rounded-md text-sm"
        />
      </div>

      <div className="space-y-2">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No users found
          </div>
        ) : (
          filteredUsers.map((user) => (
            <Card key={user.id} className="p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-sm">{user.name || 'Unknown'}</h3>
                    <Badge className={getRoleColor(user.role)}>
                      {getRoleDisplay(user.role)}
                    </Badge>
                    <Badge className={getStatusColor(user.status)}>
                      {getStatusDisplay(user.status)}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600">{user.email || 'No email'}</p>
                  
                  {/* Family Info */}
                  <div className="mt-2 text-xs text-gray-700 space-y-1">
                    {user.status === 'parent' && user.family.children.length > 0 && (
                      <div>
                        <span className="font-semibold">Children:</span> {user.family.children.map(c => c.name).join(', ')}
                      </div>
                    )}
                    {user.status === 'child' && user.family.parentName && (
                      <div>
                        <span className="font-semibold">Parent:</span> {user.family.parentName}
                      </div>
                    )}
                    {user.status === 'undefined' && (
                      <div className="text-gray-500">No family role assigned</div>
                    )}
                  </div>
                </div>

                <Button
                  onClick={() => handleEditUser(user)}
                  variant="outline"
                  size="sm"
                >
                  Edit
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {selectedUser && (
        <UserEditModal
          user={selectedUser}
          isOpen={isEditModalOpen}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
