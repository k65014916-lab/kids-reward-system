'use client';

import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Loader2, Search } from 'lucide-react';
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

  // Load all users with family info
  const { data: users = [], isLoading, error, refetch } = trpc.admin.listUsersWithFamily.useQuery();

  // Filter users based on search term
  const filteredUsers = users.filter(user =>
    (user.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setSelectedUser(null);
    refetch();
  };

  const getStatusBadgeColor = (status: string | null) => {
    if (status === 'parent') return 'bg-blue-500 text-white';
    if (status === 'child') return 'bg-green-500 text-white';
    return 'bg-gray-500 text-white';
  };

  const getStatusText = (status: string | null) => {
    if (status === 'parent') return 'Parent';
    if (status === 'child') return 'Child';
    return 'Undefined';
  };

  const getRoleText = (role: string) => {
    return role === 'admin' ? 'Admin' : 'User';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="ml-2">Loading users...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 border border-red-500 rounded text-red-600">
        <p>Error loading users: {error.message}</p>
        <Button size="sm" onClick={() => refetch()} className="mt-2">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-2">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <span className="text-sm text-muted-foreground">
          {filteredUsers.length} / {users.length}
        </span>
      </div>

      {/* Users List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No users found</p>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <Card key={user.id} className="p-4 flex items-center justify-between hover:bg-accent/50 transition">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <p className="font-semibold">{user.name || 'Unknown'}</p>
                  <Badge variant="outline" className="text-xs">
                    {getRoleText(user.role)}
                  </Badge>
                  <Badge className={`text-xs ${getStatusBadgeColor(user.status)}`}>
                    {getStatusText(user.status)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{user.email || 'No email'}</p>
                
                {/* Family Info */}
                {user.status === 'parent' && user.family.children.length > 0 && (
                  <p className="text-xs text-green-600 mt-1">
                    👶 {user.family.children.length} child(ren): {user.family.children.map(c => c.name).join(', ')}
                  </p>
                )}
                {user.status === 'child' && user.family.parentName && (
                  <p className="text-xs text-blue-600 mt-1">
                    👨‍👩‍👧 Parent: {user.family.parentName}
                  </p>
                )}
              </div>

              {/* Edit Button */}
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleEditUser(user)}
                className="ml-2"
              >
                Edit
              </Button>
            </Card>
          ))
        )}
      </div>

      {/* Edit Modal */}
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
