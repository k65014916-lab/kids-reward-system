import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Coins, Users, TrendingUp, BarChart3, Plus } from "lucide-react";
import Layout from "@/components/Layout";
import { getRankName } from "@shared/ranks";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";

export default function ParentDashboard() {
  const { data: children } = trpc.child.list.useQuery();
  const utils = trpc.useUtils();

  const totalCoins = children?.reduce((sum, child) => sum + (child.coinBalance || 0), 0) || 0;
  const totalRating = children?.reduce((sum, child) => sum + (child.rating || 0), 0) || 0;
  const avgRating = children && children.length > 0 ? Math.round(totalRating / children.length) : 0;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary">👨‍👩‍👧 PARENT DASHBOARD</h1>
            <p className="text-muted-foreground">Monitor your children's progress</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="pixel-button">
                <Plus className="w-4 h-4 mr-2" />
                ADD CHILD
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Child</DialogTitle>
              </DialogHeader>
              <AddChildForm onSuccess={() => utils.child.list.invalidate()} />
            </DialogContent>
          </Dialog>
        </div>

        {/* System Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Children
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">{children?.length || 0}</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Coins className="w-4 h-4" />
                Total Coins
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-yellow-400">{totalCoins}</p>
              <p className="text-xs text-muted-foreground mt-2">In circulation</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Avg Rating
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-400">{avgRating}</p>
              <p className="text-xs text-muted-foreground mt-2">Average across children</p>
            </CardContent>
          </Card>

          <Card className="pixel-border">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Total Rating
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-400">{totalRating}</p>
              <p className="text-xs text-muted-foreground mt-2">Combined rating</p>
            </CardContent>
          </Card>
        </div>

        {/* Children List */}
        <Card className="pixel-border">
          <CardHeader>
            <CardTitle className="text-lg">👶 YOUR CHILDREN</CardTitle>
            <p className="text-xs text-muted-foreground">Individual progress and statistics</p>
          </CardHeader>
          <CardContent>
            {!children || children.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No children added yet</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {children.map((child) => (
                  <Card key={child.id} className="pixel-border bg-background/50">
                    <CardHeader>
                      <CardTitle className="text-base">{child.name}</CardTitle>
                      <Badge variant="outline">{getRankName(child.rank || 0)}</Badge>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Coins:</span>
                        <span className="font-semibold text-yellow-400">{child.coinBalance || 0}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Rating:</span>
                        <span className="font-semibold text-green-400">{child.rating || 0}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs">Rank:</span>
                        <span className="font-semibold text-blue-400">Level {child.rank || 0}</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded h-2">
                        <div 
                          className="bg-green-400 h-2 rounded transition-all"
                          style={{ width: `${Math.min((child.rating || 0) % 100, 100)}%` }}
                        />
                      </div>
                      <Button size="sm" variant="outline" className="w-full">
                        View Details
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function AddChildForm({ onSuccess }: { onSuccess: () => void }) {
  const [name, setName] = useState("");
  const utils = trpc.useUtils();

  const createChildMutation = trpc.child.create.useMutation({
    onSuccess: () => {
      onSuccess();
      utils.child.list.invalidate();
      setName("");
    },
  });

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Child's name"
        className="w-full px-3 py-2 border border-border rounded bg-background"
      />
      <Button
        onClick={() => createChildMutation.mutate({ name, coinBalance: 0 })}
        disabled={!name || createChildMutation.isPending}
        className="w-full"
      >
        Create Child
      </Button>
    </div>
  );
}
