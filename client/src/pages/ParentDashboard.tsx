import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Coins, Users, TrendingUp, BarChart3 } from "lucide-react";

import { getRankName } from "@shared/ranks";
import ChildStatsModal from "@/components/ChildStatsModal";
import { ChatBox } from "@/components/ChatBox";
import { AchievementsModal } from "@/components/AchievementsModal";

export default function ParentDashboard() {
  const { data: children } = trpc.child.list.useQuery();
  const utils = trpc.useUtils();
  const [selectedChild, setSelectedChild] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);

  // Removed scroll-to-top logic to prevent conflicts with ChatBox scroll behavior

  // Auto-select first child on load
  useEffect(() => {
    if (children && children.length > 0 && !selectedChild) {
      setSelectedChild(children[0]);
    }
  }, [children, selectedChild]);

  const totalCoins = children?.reduce((sum, child) => sum + (child.coinBalance || 0), 0) || 0;
  const totalRating = children?.reduce((sum, child) => sum + (child.rating || 0), 0) || 0;
  const avgRating = children && children.length > 0 ? Math.round(totalRating / children.length) : 0;

  return (
    <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-primary">👨‍👩‍👧 PARENT DASHBOARD</h1>
          <p className="text-muted-foreground">Monitor your children's progress</p>
        </div>



        {/* Chat and Child Info Grid */}
        {selectedChild && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Child Info Card */}
            <Card className="pixel-border bg-background/50">
              <CardHeader>
                <CardTitle className="text-base">{selectedChild.name}</CardTitle>
                <Badge variant="outline">{getRankName(selectedChild.rating || 0)}</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs">Coins:</span>
                  <span className="font-semibold text-yellow-400">{selectedChild.coinBalance || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs">Rating:</span>
                  <span className="font-semibold text-green-400">{selectedChild.rating || 0}</span>
                </div>
                <div 
                  className="flex items-center justify-between cursor-pointer hover:bg-blue-500/10 p-2 rounded transition-colors"
                  onClick={() => setShowAchievementsModal(true)}
                >
                  <span className="text-xs">Rank:</span>
                  <span className="font-semibold text-blue-400">{getRankName(selectedChild.rating || 0)} 🏆</span>
                </div>
                <div className="w-full bg-gray-700 rounded h-2">
                  <div 
                    className="bg-green-400 h-2 rounded transition-all"
                    style={{ width: `${Math.min((selectedChild.rating || 0) % 100, 100)}%` }}
                  />
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setIsModalOpen(true)}
                >
                  View Details
                </Button>
              </CardContent>
            </Card>

            {/* Chat Card */}
            <Card className="pixel-border bg-background/50">
              <CardHeader>
                <CardTitle className="text-base">💬 Chat</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ChatBox childId={selectedChild.id} childName={selectedChild.name} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Child Stats Modal */}
        <ChildStatsModal 
          child={selectedChild} 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
        />

        {/* Achievements Modal */}
        {selectedChild && (
          <AchievementsModal
            isOpen={showAchievementsModal}
            onClose={() => setShowAchievementsModal(false)}
            currentRating={selectedChild.rating || 0}
          />
        )}
      </div>
  );
}
