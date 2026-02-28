import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, Gift, ListTodo, Zap } from "lucide-react";
import { useState, useEffect } from "react";

import { SegaEmulator, SegaBanner } from "@/components/SegaEmulator";
import { toast } from "sonner";
import { getRankName, getProgressToNextRank, getPointsToNextRank } from "@shared/ranks";
import { AchievementsModal } from "@/components/AchievementsModal";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";

export default function Home() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: childrenList } = trpc.child.list.useQuery();
  const { data: rewards } = trpc.reward.list.useQuery();

  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isPlayingSega, setIsPlayingSega] = useState(false);
  const [selectedSegaRom, setSelectedSegaRom] = useState<{ url: string; id: number } | null>(null);
  
  // Track window size for responsive game
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const utils = trpc.useUtils();
  

  
  const isChildUser = user?.status === 'child';
  const selectedChild = isChildUser 
    ? childrenList?.[0]
    : (selectedChildId ? childrenList?.find(c => c.id === selectedChildId) : childrenList?.[0]);
  const { data: tasks } = trpc.task.listByChild.useQuery(
    { childId: selectedChild?.id || 0 },
    { enabled: !!selectedChild?.id }
  );
  const firstChild = selectedChild;
  const availableTasks = tasks?.filter(t => t.status === "available") || [];
  const availableRewards = rewards?.filter(r => r.isAvailable) || [];



  return (
    <Layout>
      <div className="space-y-4 md:space-y-8">
        {/* Welcome Section - Centered - Responsive */}
        <div className="text-center space-y-2 md:space-y-4 pixel-float py-4 md:py-8">
          <h1 className="text-2xl md:text-5xl font-bold text-primary">
            WELCOME PLAYER!
          </h1>
          <p className="text-xs md:text-base text-muted-foreground max-w-2xl mx-auto">
            Complete tasks to earn coins and unlock awesome rewards. 
            Be responsible, honest, and careful to maximize your earnings!
          </p>
        </div>

        {childrenList && childrenList.length > 1 && (
          <Card className="pixel-border bg-gradient-to-r from-purple-900/20 to-blue-900/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-sm font-semibold">👨‍👧 Select Child:</span>
                <div className="flex gap-2 flex-wrap">
                  {childrenList.map(child => (
                    <button
                      key={child.id}
                      onClick={() => setSelectedChildId(child.id)}
                      className={`px-4 py-2 rounded border-2 transition-all ${
                        (selectedChildId === child.id || (!selectedChildId && childrenList[0]?.id === child.id))
                          ? 'border-primary bg-primary/20 text-primary font-bold'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {child.name}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}




        {/* SEGA Genesis Emulator Section */}
        <div className="w-full">
          {isPlayingSega && selectedSegaRom ? (
            <SegaEmulator
              onClose={() => {
                setIsPlayingSega(false);
                setSelectedSegaRom(null);
              }}
              romUrl={selectedSegaRom.url}
              romId={selectedSegaRom.id}
            />
          ) : (
            <SegaBanner onPlay={(romUrl: string, romId: number) => {
              setSelectedSegaRom({ url: romUrl, id: romId });
              setIsPlayingSega(true);
            }} />
          )}
        </div>



        
        {/* Achievements Modal */}
        {firstChild && (
          <AchievementsModal
            isOpen={showAchievementsModal}
            onClose={() => setShowAchievementsModal(false)}
            currentRating={firstChild.rating}
          />
        )}
      </div>
    </Layout>
  );
}
