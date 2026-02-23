/**
 * Ranking system with 32 ranks and exponential progression
 */

export const RANKS = [
  { rank: 0, name: "Рекрут", minRating: 0, maxRating: 99 },
  { rank: 1, name: "Следопыт", minRating: 100, maxRating: 249 },
  { rank: 2, name: "Хищник", minRating: 250, maxRating: 449 },
  { rank: 3, name: "Мастер Тени", minRating: 450, maxRating: 699 },
  { rank: 4, name: "Берсерк", minRating: 700, maxRating: 999 },
  { rank: 5, name: "Титан", minRating: 1000, maxRating: 1349 },
  { rank: 6, name: "Инквизитор", minRating: 1350, maxRating: 1749 },
  { rank: 7, name: "Оракул", minRating: 1750, maxRating: 2199 },
  { rank: 8, name: "Пожиратель", minRating: 2200, maxRating: 2699 },
  { rank: 9, name: "Авангард", minRating: 2700, maxRating: 3249 },
  { rank: 10, name: "Левиафан", minRating: 3250, maxRating: 3849 },
  { rank: 11, name: "Фантом", minRating: 3850, maxRating: 4499 },
  { rank: 12, name: "Палач", minRating: 4500, maxRating: 5199 },
  { rank: 13, name: "Арбитр", minRating: 5200, maxRating: 5949 },
  { rank: 14, name: "Доминатор", minRating: 5950, maxRating: 6749 },
  { rank: 15, name: "Завоеватель", minRating: 6750, maxRating: 7599 },
  { rank: 16, name: "Ликвидатор", minRating: 7600, maxRating: 8499 },
  { rank: 17, name: "Оверлорд", minRating: 8500, maxRating: 9449 },
  { rank: 18, name: "Мясник", minRating: 9450, maxRating: 10449 },
  { rank: 19, name: "Гранд-Доминатор", minRating: 10450, maxRating: 11499 },
  { rank: 20, name: "Техно-Мясник", minRating: 11500, maxRating: 12599 },
  { rank: 21, name: "Кибер-Завоеватель", minRating: 12600, maxRating: 13749 },
  { rank: 22, name: "Трэш-Ликвидатор", minRating: 13750, maxRating: 14949 },
  { rank: 23, name: "Ультра-Хищник", minRating: 14950, maxRating: 16199 },
  { rank: 24, name: "Альфа-Титан", minRating: 16200, maxRating: 17499 },
  { rank: 25, name: "Скилл-Агрессор", minRating: 17500, maxRating: 18849 },
  { rank: 26, name: "Мастер-Потрошитель", minRating: 18850, maxRating: 20249 },
  { rank: 27, name: "Финальный Босс", minRating: 20250, maxRating: 21699 },
  { rank: 28, name: "Абсолютный Властелин", minRating: 21700, maxRating: 23199 },
  { rank: 29, name: "Космический Император", minRating: 23200, maxRating: 24749 },
  { rank: 30, name: "Вечный Архонт", minRating: 24750, maxRating: 26349 },
  { rank: 31, name: "Бог Войны", minRating: 26350, maxRating: 99999 },
] as const;

export type Rank = (typeof RANKS)[number];

/**
 * Get rank by rating points
 */
export function getRankByRating(rating: number): Rank {
  return RANKS.find((r) => rating >= r.minRating && rating <= r.maxRating) || RANKS[0];
}

/**
 * Get rank name by rating
 */
export function getRankName(rating: number): string {
  return getRankByRating(rating).name;
}

/**
 * Get rank number by rating
 */
export function getRankNumber(rating: number): number {
  return getRankByRating(rating).rank;
}

/**
 * Get progress to next rank (0-100%)
 */
export function getProgressToNextRank(rating: number): number {
  const currentRank = getRankByRating(rating);
  const nextRank = RANKS[currentRank.rank + 1];
  
  if (!nextRank) return 100; // Already at max rank
  
  const currentMin = currentRank.minRating;
  const nextMin = nextRank.minRating;
  const progress = ((rating - currentMin) / (nextMin - currentMin)) * 100;
  
  return Math.min(100, Math.max(0, progress));
}

/**
 * Get points needed to next rank
 */
export function getPointsToNextRank(rating: number): number {
  const currentRank = getRankByRating(rating);
  const nextRank = RANKS[currentRank.rank + 1];
  
  if (!nextRank) return 0; // Already at max rank
  
  return nextRank.minRating - rating;
}

/**
 * Points for completing a task
 */
export const TASK_COMPLETION_POINTS = 10;

/**
 * Points lost for rejecting a task
 */
export const TASK_REJECTION_POINTS = -5;
