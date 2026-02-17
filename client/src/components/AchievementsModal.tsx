import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ACHIEVEMENTS, getUnlockedAchievements, getCurrentAchievement } from "@shared/achievements";
import { ScrollArea } from "@/components/ui/scroll-area";

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRating: number;
}

export function AchievementsModal({ isOpen, onClose, currentRating }: AchievementsModalProps) {
  const unlockedAchievements = getUnlockedAchievements(currentRating);
  const currentAchievement = getCurrentAchievement(currentRating);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] bg-slate-950 border-yellow-400/30 w-[95vw] sm:w-full">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-2xl text-yellow-300 leading-tight">🏆 Достижения</DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-full pr-4">
          <div className="space-y-4">
            {/* Current Achievement Highlight */}
            <div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border border-yellow-400/50 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
              <div className="flex items-center gap-2 sm:gap-3 mb-2">
                <span className="text-2xl sm:text-3xl flex-shrink-0">{currentAchievement.icon}</span>
                <div>
                  <h3 className="text-base sm:text-xl text-yellow-300 font-bold leading-tight">{currentAchievement.name}</h3>
                  <p className="text-sm text-yellow-200">Текущее достижение</p>
                </div>
              </div>
              <p className="text-yellow-100 text-xs sm:text-sm">{currentAchievement.description}</p>
              <div className="mt-2 text-xs text-yellow-300">
                Требуемый рейтинг: {currentAchievement.minRating}+ • Ранг: {currentAchievement.rank + 1}
              </div>
            </div>

            {/* All Achievements */}
            <div>
              <h3 className="text-base sm:text-lg text-yellow-300 font-bold mb-2 sm:mb-3">Все достижения</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3">
                {ACHIEVEMENTS.map((achievement) => {
                  const isUnlocked = unlockedAchievements.some(a => a.id === achievement.id);
                  
                  return (
                    <div
                      key={achievement.id}
                      className={`border rounded-lg p-2 sm:p-3 transition-all ${
                        isUnlocked
                          ? "bg-slate-800/50 border-yellow-400/50 hover:border-yellow-300"
                          : "bg-slate-900/50 border-slate-700/50 opacity-60"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-xl sm:text-2xl flex-shrink-0">{achievement.icon}</span>
                        <div className="flex-1">
                          <h4 className={`font-bold text-xs sm:text-sm leading-tight ${isUnlocked ? "text-yellow-300" : "text-slate-400"}`}>
                            {achievement.name}
                          </h4>
                          <p className={`text-xs mt-1 ${isUnlocked ? "text-yellow-100" : "text-slate-500"}`}>
                            {achievement.description}
                          </p>
                          <div className={`text-xs mt-2 ${isUnlocked ? "text-yellow-400" : "text-slate-600"}`}>
                            <div>Рейтинг: {achievement.minRating}+</div>
                            <div>Ранг: {achievement.rank + 1}</div>
                          </div>
                          {isUnlocked && (
                            <div className="mt-2 inline-block bg-yellow-400/20 text-yellow-300 text-xs px-2 py-1 rounded">
                              ✓ Разблокировано
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Info */}
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-3 mt-6">
              <p className="text-xs text-slate-400">
                💡 Каждое достижение соответствует новому рангу. Выполняй задания, зарабатывай рейтинг и открывай новые достижения!
              </p>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
