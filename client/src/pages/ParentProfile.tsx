import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, Coins, Users } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function ParentProfile() {
  const { data: parentProfile } = trpc.parent.getProfile.useQuery();
  const { data: childrenList } = trpc.child.list.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-primary mb-4">👤 PROFILE</h2>
        
        {/* Profile Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <User className="w-4 h-4" />
                NAME
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-primary">{parentProfile?.name || "N/A"}</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Mail className="w-4 h-4" />
                EMAIL
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-mono text-muted-foreground break-all">{parentProfile?.email || "N/A"}</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Coins className="w-4 h-4" />
                COINS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-yellow-400">{parentProfile?.coinBalance || 0}</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="w-4 h-4" />
                CHILDREN
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-400">{childrenList?.length || 0}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Children List */}
      <div>
        <h3 className="text-lg font-bold text-primary mb-3">Your Children</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {childrenList && childrenList.length > 0 ? (
            childrenList.map((child) => (
              <Card key={child.id} className="pixel-border">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    {child.avatarUrl && (
                      <img
                        src={child.avatarUrl}
                        alt={child.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <p className="font-bold text-primary">{child.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {child.coinBalance} coins • Rating: {child.rating}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="pixel-border col-span-full">
              <CardContent className="pt-4 text-center text-muted-foreground">
                No children added yet
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
