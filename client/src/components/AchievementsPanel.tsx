import { useMemo } from 'react';
import { AchievementBadge } from './AchievementBadge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Achievement {
  id: number;
  key: string;
  title: string;
  description: string | null;
  icon: string | null;
  category: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

interface ChildAchievementWithData {
  id: number;
  childId: number;
  achievementId: number;
  unlockedAt: Date;
  achievement: Achievement;
}

interface AchievementsPanelProps {
  allAchievements: Achievement[];
  unlockedAchievements: ChildAchievementWithData[];
}

export function AchievementsPanel({
  allAchievements,
  unlockedAchievements,
}: AchievementsPanelProps) {
  const unlockedIds = useMemo(
    () => new Set(unlockedAchievements.map((a) => a.achievementId)),
    [unlockedAchievements]
  );

  const unlockedMap = useMemo(
    () =>
      new Map(
        unlockedAchievements.map((a) => [a.achievementId, a.unlockedAt])
      ),
    [unlockedAchievements]
  );

  const categories = useMemo(() => {
    const cats = new Set(allAchievements.map((a) => a.category));
    return Array.from(cats).sort();
  }, [allAchievements]);

  const achievementsByCategory = useMemo(() => {
    const map = new Map<string, Achievement[]>();
    for (const achievement of allAchievements) {
      if (!map.has(achievement.category)) {
        map.set(achievement.category, []);
      }
      map.get(achievement.category)!.push(achievement);
    }
    return map;
  }, [allAchievements]);

  const stats = useMemo(() => {
    const total = allAchievements.length;
    const unlocked = unlockedIds.size;
    const byRarity = {
      common: 0,
      uncommon: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
    };

    for (const achievement of allAchievements) {
      byRarity[achievement.rarity]++;
    }

    return { total, unlocked, byRarity };
  }, [allAchievements, unlockedIds]);

  const categoryLabels: Record<string, string> = {
    coins: '💰 Монеты',
    tasks: '🎯 Задачи',
    weekly: '🌟 Еженедельные',
    special: '🏆 Специальные',
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <Card className="p-4 bg-gradient-to-r from-purple-900/20 to-blue-900/20 border-purple-500/30">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-sm text-gray-400">Разблокировано</div>
            <div className="text-2xl font-bold text-purple-400">
              {stats.unlocked}/{stats.total}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Легендарные</div>
            <div className="text-2xl font-bold text-yellow-400">
              {unlockedAchievements.filter(
                (a) => a.achievement.rarity === 'legendary'
              ).length}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Эпические</div>
            <div className="text-2xl font-bold text-purple-400">
              {unlockedAchievements.filter(
                (a) => a.achievement.rarity === 'epic'
              ).length}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Редкие</div>
            <div className="text-2xl font-bold text-blue-400">
              {unlockedAchievements.filter(
                (a) => a.achievement.rarity === 'rare'
              ).length}
            </div>
          </div>
        </div>
      </Card>

      {/* Achievements by Category */}
      <Tabs defaultValue={categories[0]} className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {categoryLabels[cat] || cat}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((cat) => (
          <TabsContent key={cat} value={cat} className="space-y-4">
            <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4">
              {achievementsByCategory.get(cat)?.map((achievement) => (
                <AchievementBadge
                  key={achievement.id}
                  icon={achievement.icon || '🏅'}
                  title={achievement.title}
                  description={achievement.description || undefined}
                  rarity={achievement.rarity}
                  isUnlocked={unlockedIds.has(achievement.id)}
                  unlockedAt={unlockedMap.get(achievement.id)}
                />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
