/**
 * Achievements system with milestones for each rank
 */

export const ACHIEVEMENTS = [
  // Рекрут (0-99)
  { id: 1, name: "Новичок", description: "Достигнуть ранга Рекрут", minRating: 0, rank: 0, icon: "🎖️" },
  
  // Следопыт (100-249)
  { id: 2, name: "Следопыт", description: "Достигнуть ранга Следопыт", minRating: 100, rank: 1, icon: "🗺️" },
  
  // Хищник (250-449)
  { id: 3, name: "Хищник", description: "Достигнуть ранга Хищник", minRating: 250, rank: 2, icon: "🐺" },
  
  // Мастер Тени (450-699)
  { id: 4, name: "Мастер Тени", description: "Достигнуть ранга Мастер Тени", minRating: 450, rank: 3, icon: "🌑" },
  
  // Берсерк (700-999)
  { id: 5, name: "Берсерк", description: "Достигнуть ранга Берсерк", minRating: 700, rank: 4, icon: "⚔️" },
  
  // Титан (1000-1349)
  { id: 6, name: "Титан", description: "Достигнуть ранга Титан", minRating: 1000, rank: 5, icon: "🗿" },
  
  // Инквизитор (1350-1749)
  { id: 7, name: "Инквизитор", description: "Достигнуть ранга Инквизитор", minRating: 1350, rank: 6, icon: "⚡" },
  
  // Оракул (1750-2199)
  { id: 8, name: "Оракул", description: "Достигнуть ранга Оракул", minRating: 1750, rank: 7, icon: "🔮" },
  
  // Пожиратель (2200-2699)
  { id: 9, name: "Пожиратель", description: "Достигнуть ранга Пожиратель", minRating: 2200, rank: 8, icon: "👹" },
  
  // Авангард (2700-3249)
  { id: 10, name: "Авангард", description: "Достигнуть ранга Авангард", minRating: 2700, rank: 9, icon: "🛡️" },
  
  // Левиафан (3250-3849)
  { id: 11, name: "Левиафан", description: "Достигнуть ранга Левиафан", minRating: 3250, rank: 10, icon: "🐉" },
  
  // Фантом (3850-4499)
  { id: 12, name: "Фантом", description: "Достигнуть ранга Фантом", minRating: 3850, rank: 11, icon: "👻" },
  
  // Палач (4500-5199)
  { id: 13, name: "Палач", description: "Достигнуть ранга Палач", minRating: 4500, rank: 12, icon: "🪓" },
  
  // Арбитр (5200-5949)
  { id: 14, name: "Арбитр", description: "Достигнуть ранга Арбитр", minRating: 5200, rank: 13, icon: "⚖️" },
  
  // Доминатор (5950-6749)
  { id: 15, name: "Доминатор", description: "Достигнуть ранга Доминатор", minRating: 5950, rank: 14, icon: "👑" },
  
  // Завоеватель (6750-7599)
  { id: 16, name: "Завоеватель", description: "Достигнуть ранга Завоеватель", minRating: 6750, rank: 15, icon: "🏰" },
  
  // Ликвидатор (7600-8499)
  { id: 17, name: "Ликвидатор", description: "Достигнуть ранга Ликвидатор", minRating: 7600, rank: 16, icon: "💣" },
  
  // Оверлорд (8500-9449)
  { id: 18, name: "Оверлорд", description: "Достигнуть ранга Оверлорд", minRating: 8500, rank: 17, icon: "😈" },
  
  // Мясник (9450-10449)
  { id: 19, name: "Мясник", description: "Достигнуть ранга Мясник", minRating: 9450, rank: 18, icon: "🔪" },
  
  // Гранд-Доминатор (10450-11499)
  { id: 20, name: "Гранд-Доминатор", description: "Достигнуть ранга Гранд-Доминатор", minRating: 10450, rank: 19, icon: "💎" },
  
  // Техно-Мясник (11500-12599)
  { id: 21, name: "Техно-Мясник", description: "Достигнуть ранга Техно-Мясник", minRating: 11500, rank: 20, icon: "🤖" },
  
  // Кибер-Завоеватель (12600-13749)
  { id: 22, name: "Кибер-Завоеватель", description: "Достигнуть ранга Кибер-Завоеватель", minRating: 12600, rank: 21, icon: "🦾" },
  
  // Трэш-Ликвидатор (13750-14949)
  { id: 23, name: "Трэш-Ликвидатор", description: "Достигнуть ранга Трэш-Ликвидатор", minRating: 13750, rank: 22, icon: "🗑️" },
  
  // Ультра-Хищник (14950-16199)
  { id: 24, name: "Ультра-Хищник", description: "Достигнуть ранга Ультра-Хищник", minRating: 14950, rank: 23, icon: "🦖" },
  
  // Альфа-Титан (16200-17499)
  { id: 25, name: "Альфа-Титан", description: "Достигнуть ранга Альфа-Титан", minRating: 16200, rank: 24, icon: "🏔️" },
  
  // Скилл-Агрессор (17500-18849)
  { id: 26, name: "Скилл-Агрессор", description: "Достигнуть ранга Скилл-Агрессор", minRating: 17500, rank: 25, icon: "⚡" },
  
  // Мастер-Потрошитель (18850-20249)
  { id: 27, name: "Мастер-Потрошитель", description: "Достигнуть ранга Мастер-Потрошитель", minRating: 18850, rank: 26, icon: "🎯" },
  
  // Финальный Босс (20250-21699)
  { id: 28, name: "Финальный Босс", description: "Достигнуть ранга Финальный Босс", minRating: 20250, rank: 27, icon: "🎮" },
  
  // Абсолютный Властелин (21700-23199)
  { id: 29, name: "Абсолютный Властелин", description: "Достигнуть ранга Абсолютный Властелин", minRating: 21700, rank: 28, icon: "🔱" },
  
  // Космический Император (23200-24749)
  { id: 30, name: "Космический Император", description: "Достигнуть ранга Космический Император", minRating: 23200, rank: 29, icon: "🌌" },
  
  // Вечный Архонт (24750-26349)
  { id: 31, name: "Вечный Архонт", description: "Достигнуть ранга Вечный Архонт", minRating: 24750, rank: 30, icon: "⏳" },
  
  // Бог Войны (26350+)
  { id: 32, name: "Бог Войны", description: "Достигнуть ранга Бог Войны", minRating: 26350, rank: 31, icon: "⚔️" },
] as const;

export type Achievement = (typeof ACHIEVEMENTS)[number];

/**
 * Get achievements unlocked by current rating
 */
export function getUnlockedAchievements(rating: number): Achievement[] {
  return ACHIEVEMENTS.filter(a => rating >= a.minRating);
}

/**
 * Get current achievement (highest unlocked)
 */
export function getCurrentAchievement(rating: number): Achievement {
  const unlocked = getUnlockedAchievements(rating);
  return unlocked[unlocked.length - 1] || ACHIEVEMENTS[0];
}

/**
 * Get next achievement
 */
export function getNextAchievement(rating: number): Achievement | null {
  const current = getCurrentAchievement(rating);
  const nextIndex = current.id; // id is 1-indexed
  if (nextIndex >= ACHIEVEMENTS.length) return null;
  const achievementsList = [...ACHIEVEMENTS];
  return achievementsList[nextIndex] || null;
}

/**
 * Get progress to next achievement (0-100%)
 */
export function getProgressToNextAchievement(rating: number): number {
  const current = getCurrentAchievement(rating);
  const next = getNextAchievement(rating);
  
  if (!next) return 100; // Already at max
  
  const currentMin = current.minRating;
  const nextMin = next.minRating;
  const progress = ((rating - currentMin) / (nextMin - currentMin)) * 100;
  
  return Math.min(100, Math.max(0, progress));
}

/**
 * Get points needed to next achievement
 */
export function getPointsToNextAchievement(rating: number): number {
  const next = getNextAchievement(rating);
  if (!next) return 0;
  return next.minRating - rating;
}
