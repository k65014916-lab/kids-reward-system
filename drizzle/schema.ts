import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, date } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  status: mysqlEnum("status", ["undefined", "parent", "child"]).default("undefined").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Parent profiles - link users to their children
 */
export const parents = mysqlTable("parents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  coinBalance: int("coinBalance").default(0).notNull(),
  taskHeaderText: varchar("taskHeaderText", { length: 255 }).default("AVAILABLE TASKS").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Parent = typeof parents.$inferSelect;
export type InsertParent = typeof parents.$inferInsert;

/**
 * Child profiles - each child has their own coin balance and is linked to a parent
 */
export const children = mysqlTable("children", {
  id: int("id").autoincrement().primaryKey(),
  parentId: int("parentId"),
  userId: int("userId"),  // Link to user account (for child login)
  name: varchar("name", { length: 255 }).notNull(),
  avatarUrl: text("avatarUrl"),  // Profile avatar image
  coinBalance: int("coinBalance").default(0).notNull(),
  rating: int("rating").default(0).notNull(),
  rank: int("rank").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Child = typeof children.$inferSelect;
export type InsertChild = typeof children.$inferInsert;

/**
 * Rewards/gifts that children can claim with coins
 */
export const rewards = mysqlTable("rewards", {
  id: int("id").autoincrement().primaryKey(),
  parentId: int("parentId").notNull(),  // Link to parent who created this reward
  childId: int("childId").notNull(),  // Link to child this reward is for
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  coinPrice: int("coinPrice").notNull(),
  imageUrl: text("imageUrl"),
  videoUrl: text("videoUrl"),
  customSoundUrl: text("customSoundUrl"),
  isAvailable: boolean("isAvailable").default(true).notNull(),
  isFree: boolean("isFree").default(false).notNull(),  // Free reward - can be claimed without coins
  published: boolean("published").default(false).notNull(),  // Draft status
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Reward = typeof rewards.$inferSelect;
export type InsertReward = typeof rewards.$inferInsert;

/**
 * Tasks that children can complete to earn coins
 */
export const tasks = mysqlTable("tasks", {
  id: int("id").autoincrement().primaryKey(),
  parentId: int("parentId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  coinReward: int("coinReward").notNull(),
  type: mysqlEnum("type", ["mandatory", "parent_created"]).notNull(),
  deadline: timestamp("deadline"),
  status: mysqlEnum("status", ["available", "selected", "completed", "verified", "failed", "expired"]).default("available").notNull(),
  childId: int("childId"),
  imageUrl: text("imageUrl"),
  taskLink: text("taskLink"),
  audioUrl: text("audioUrl"),  // Audio file for task instructions
  isHot: boolean("isHot").default(false).notNull(),
  customSoundUrl: text("customSoundUrl"),
  published: boolean("published").default(false).notNull(),  // Draft status
  isTemporary: boolean("isTemporary").default(false).notNull(),  // Whether this task has an expiration time
  expiresAt: timestamp("expiresAt"),  // When the task expires (becomes unavailable)
  isRecurring: boolean("isRecurring").default(false).notNull(),  // Whether this task should be republished after approval
  completionCount: int("completionCount").default(0).notNull(),  // Number of times this recurring task has been completed
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;

/**
 * Transaction history for full transparency
 */
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  childId: int("childId").notNull(),
  amount: int("amount").notNull(), // positive for credit, negative for debit
  type: mysqlEnum("type", ["task_completion", "manual_credit", "manual_debit", "reward_claim", "penalty", "game_reward", "daily_challenge"]).notNull(),
  description: text("description").notNull(),
  relatedTaskId: int("relatedTaskId"),
  relatedRewardId: int("relatedRewardId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

/**
 * App settings including currency exchange rate
 */
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = typeof settings.$inferInsert;

/**
 * Reward claims tracking
 */
export const rewardClaims = mysqlTable("rewardClaims", {
  id: int("id").autoincrement().primaryKey(),
  childId: int("childId").notNull(),
  rewardId: int("rewardId").notNull(),
  coinsCost: int("coinsCost").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "fulfilled"]).default("pending").notNull(),
  claimedAt: timestamp("claimedAt").defaultNow().notNull(),
  approvedAt: timestamp("approvedAt"),
  fulfilledAt: timestamp("fulfilledAt"),
});

export type RewardClaim = typeof rewardClaims.$inferSelect;
export type InsertRewardClaim = typeof rewardClaims.$inferInsert;

/**
 * Task completion proofs with photos and comments
 */
export const taskProofs = mysqlTable("taskProofs", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").notNull(),
  childId: int("childId").notNull(),
  photoUrl: text("photoUrl"),
  comment: text("comment"),
  status: mysqlEnum("status", ["submitted", "approved", "rejected"]).default("submitted").notNull(),
  parentComment: text("parentComment"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  reviewedAt: timestamp("reviewedAt"),
});

export type TaskProof = typeof taskProofs.$inferSelect;
export type InsertTaskProof = typeof taskProofs.$inferInsert;

/**
 * Parent-Child relationship management
 * Allows admins to assign children to parents
 */
export const parentChildren = mysqlTable("parentChildren", {
  id: int("id").autoincrement().primaryKey(),
  parentId: int("parentId").notNull(),
  childId: int("childId").notNull(),
  assignedAt: timestamp("assignedAt").defaultNow().notNull(),
});

export type ParentChild = typeof parentChildren.$inferSelect;
export type InsertParentChild = typeof parentChildren.$inferInsert;


/**
 * Achievements - predefined milestones and badges
 */
export const achievements = mysqlTable("achievements", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 64 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 10 }), // Emoji or icon name
  category: varchar("category", { length: 64 }).notNull(), // "coins", "tasks", "weekly", "special"
  unlockCondition: varchar("unlockCondition", { length: 255 }).notNull(), // Description of condition
  conditionValue: int("conditionValue"), // Numeric threshold
  rarity: mysqlEnum("rarity", ["common", "uncommon", "rare", "epic", "legendary"]).default("common").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;

/**
 * Child achievements - tracks which achievements each child has unlocked
 */
export const childAchievements = mysqlTable("childAchievements", {
  id: int("id").autoincrement().primaryKey(),
  childId: int("childId").notNull(),
  achievementId: int("achievementId").notNull(),
  unlockedAt: timestamp("unlockedAt").defaultNow().notNull(),
});

export type ChildAchievement = typeof childAchievements.$inferSelect;
export type InsertChildAchievement = typeof childAchievements.$inferInsert;


/**
 * Messages - parent-child messaging system
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  childId: int("childId").notNull(),
  parentId: int("parentId").notNull(),
  senderId: int("senderId").notNull(), // Either parent or child userId
  senderType: mysqlEnum("senderType", ["parent", "child"]).notNull(),
  content: text("content").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;


/**
 * Daily Challenges - special tasks that reset daily
 */
export const dailyChallenges = mysqlTable("dailyChallenges", {
  id: int("id").autoincrement().primaryKey(),
  childId: int("childId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  coinReward: int("coinReward").default(10).notNull(),
  streakBonus: int("streakBonus").default(5).notNull(), // Bonus coins per streak day
  maxStreak: int("maxStreak").default(7).notNull(), // Maximum streak days
  difficulty: mysqlEnum("difficulty", ["easy", "medium", "hard"]).default("medium").notNull(),
  date: date("date").notNull(), // The date this challenge is for
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DailyChallenge = typeof dailyChallenges.$inferSelect;
export type InsertDailyChallenge = typeof dailyChallenges.$inferInsert;

/**
 * Daily Challenge Completions - track when children complete daily challenges
 */
export const dailyChallengeCompletions = mysqlTable("dailyChallengeCompletions", {
  id: int("id").autoincrement().primaryKey(),
  childId: int("childId").notNull(),
  challengeId: int("challengeId").notNull(),
  completedAt: timestamp("completedAt").defaultNow().notNull(),
  coinsEarned: int("coinsEarned").notNull(),
  streakDays: int("streakDays").default(1).notNull(), // Current streak when completed
});

export type DailyChallengeCompletion = typeof dailyChallengeCompletions.$inferSelect;
export type InsertDailyChallengeCompletion = typeof dailyChallengeCompletions.$inferInsert;


/**
 * Activity Logs - comprehensive audit trail of all user actions
 */
export const activityLogs = mysqlTable("activityLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  parentId: int("parentId"), // For filtering logs by parent
  childId: int("childId"), // For child-related actions
  action: varchar("action", { length: 100 }).notNull(), // e.g., "task_created", "task_completed", "task_verified", "reward_claimed", "coins_added"
  actionType: mysqlEnum("actionType", [
    "task_created",
    "task_edited", 
    "task_deleted",
    "task_selected",
    "task_completed",
    "task_verified",
    "task_rejected",
    "task_expired",
    "reward_created",
    "reward_edited",
    "reward_deleted",
    "reward_claimed",
    "coins_added",
    "coins_deducted",
    "parent_created",
    "child_created",
    "user_login",
    "user_logout",
  ]).notNull(),
  details: text("details"), // JSON string with additional data (e.g., task title, coin amount, etc.)
  comment: text("comment"), // Optional comment from parent (e.g., reason for coin deduction)
  ipAddress: varchar("ipAddress", { length: 45 }), // IPv4 or IPv6
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = typeof activityLogs.$inferInsert;


/**
 * Task completion submissions - when children submit proof of task completion
 */
export const taskCompletions = mysqlTable("taskCompletions", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").notNull(),
  childId: int("childId").notNull(),
  parentId: int("parentId").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  proofUrl: text("proofUrl"), // Photo/video proof URL
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  approvedAt: timestamp("approvedAt"),
  rejectionReason: text("rejectionReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TaskCompletion = typeof taskCompletions.$inferSelect;
export type InsertTaskCompletion = typeof taskCompletions.$inferInsert;

/**
 * Reward purchase requests - when children purchase rewards (need parent approval)
 */
export const rewardPurchases = mysqlTable("rewardPurchases", {
  id: int("id").autoincrement().primaryKey(),
  rewardId: int("rewardId").notNull(),
  childId: int("childId").notNull(),
  parentId: int("parentId").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  requestedAt: timestamp("requestedAt").defaultNow().notNull(),
  approvedAt: timestamp("approvedAt"),
  rejectionReason: text("rejectionReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RewardPurchase = typeof rewardPurchases.$inferSelect;
export type InsertRewardPurchase = typeof rewardPurchases.$inferInsert;

/**
 * Reward likes and views tracking - track when children view and like rewards
 */
export const rewardLikes = mysqlTable("rewardLikes", {
  id: int("id").autoincrement().primaryKey(),
  rewardId: int("rewardId").notNull(),
  childId: int("childId").notNull(),
  parentId: int("parentId").notNull(),
  isLiked: boolean("isLiked").default(false).notNull(),
  viewCount: int("viewCount").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RewardLike = typeof rewardLikes.$inferSelect;
export type InsertRewardLike = typeof rewardLikes.$inferInsert;

/**
 * Viewed Items Tracking - track which tasks and rewards have been viewed by users
 * Used for showing "NEW" badges and red dot indicators
 */
export const viewedTasks = mysqlTable("viewedTasks", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").notNull(),
  childId: int("childId").notNull(),
  viewedAt: timestamp("viewedAt").defaultNow().notNull(),
});

export type ViewedTask = typeof viewedTasks.$inferSelect;
export type InsertViewedTask = typeof viewedTasks.$inferInsert;

/**
 * Viewed Rewards Tracking - track which rewards have been viewed by users
 * Used for showing "NEW" badges and red dot indicators
 */
export const viewedRewards = mysqlTable("viewedRewards", {
  id: int("id").autoincrement().primaryKey(),
  rewardId: int("rewardId").notNull(),
  childId: int("childId").notNull(),
  viewedAt: timestamp("viewedAt").defaultNow().notNull(),
});

export type ViewedReward = typeof viewedRewards.$inferSelect;
export type InsertViewedReward = typeof viewedRewards.$inferInsert;

/**
 * Parent Viewed Items - track which tasks and rewards have been viewed by parents
 * Used for showing "NEW" badges and red dot indicators on parent dashboard
 */
export const parentViewedTasks = mysqlTable("parentViewedTasks", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").notNull(),
  parentId: int("parentId").notNull(),
  viewedAt: timestamp("viewedAt").defaultNow().notNull(),
});

export type ParentViewedTask = typeof parentViewedTasks.$inferSelect;
export type InsertParentViewedTask = typeof parentViewedTasks.$inferInsert;

/**
 * Parent Viewed Rewards - track which rewards have been viewed by parents
 * Used for showing "NEW" badges and red dot indicators on parent dashboard
 */
export const parentViewedRewards = mysqlTable("parentViewedRewards", {
  id: int("id").autoincrement().primaryKey(),
  rewardId: int("rewardId").notNull(),
  parentId: int("parentId").notNull(),
  viewedAt: timestamp("viewedAt").defaultNow().notNull(),
});

export type ParentViewedReward = typeof parentViewedRewards.$inferSelect;
export type InsertParentViewedReward = typeof parentViewedRewards.$inferInsert;


/**
 * Treasure Chests - Interactive drop system for parents to create special chests
 * Children can open the chest to reveal an image with animation effects
 */
export const treasureChests = mysqlTable("treasureChests", {
  id: int("id").autoincrement().primaryKey(),
  parentId: int("parentId").notNull(),
  imageUrl: text("imageUrl").notNull(),  // Image revealed when chest is opened
  customSoundUrl: text("customSoundUrl"),  // Custom sound effect for opening
  isActive: boolean("isActive").default(true).notNull(),  // Only one active chest at a time
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TreasureChest = typeof treasureChests.$inferSelect;
export type InsertTreasureChest = typeof treasureChests.$inferInsert;

/**
 * Treasure Chest Opens - track when children open chests
 */
export const treasureChestOpens = mysqlTable("treasureChestOpens", {
  id: int("id").autoincrement().primaryKey(),
  chestId: int("chestId").notNull(),
  childId: int("childId").notNull(),
  openedAt: timestamp("openedAt").defaultNow().notNull(),
});

export type TreasureChestOpen = typeof treasureChestOpens.$inferSelect;
export type InsertTreasureChestOpen = typeof treasureChestOpens.$inferInsert;


/**
 * Penalties - predefined penalty types with coin costs
 */
export const penalties = mysqlTable("penalties", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  coinCost: int("coinCost").notNull(),
  isVariable: boolean("isVariable").default(false).notNull(), // true if cost is variable (e.g. furniture damage)
  emoji: varchar("emoji", { length: 10 }).default("⚠️"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type Penalty = typeof penalties.$inferSelect;
export type InsertPenalty = typeof penalties.$inferInsert;

/**
 * Penalty History - track when penalties are applied to children
 */
export const penaltyHistory = mysqlTable("penaltyHistory", {
  id: int("id").autoincrement().primaryKey(),
  penaltyId: int("penaltyId").notNull(),
  childId: int("childId").notNull(),
  parentId: int("parentId").notNull(),
  coinAmount: int("coinAmount").notNull(),
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type PenaltyHistory = typeof penaltyHistory.$inferSelect;
export type InsertPenaltyHistory = typeof penaltyHistory.$inferInsert;

/**
 * SEGA Genesis ROM files - parents can upload and manage game library
 */
export const segaRoms = mysqlTable("segaRoms", {
  id: int("id").autoincrement().primaryKey(),
  parentId: int("parentId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  romUrl: text("romUrl").notNull(), // S3 URL to ROM file
  coverImageUrl: text("coverImageUrl"), // Game cover art
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type SegaRom = typeof segaRoms.$inferSelect;
export type InsertSegaRom = typeof segaRoms.$inferInsert;

/**
 * SEGA Game Sessions - track when children play games with time limits
 */
export const segaGameSessions = mysqlTable("segaGameSessions", {
  id: int("id").autoincrement().primaryKey(),
  childId: int("childId").notNull(),
  romId: int("romId").notNull(),
  durationMinutes: int("durationMinutes").notNull(), // How many minutes purchased
  coinsCost: int("coinsCost").notNull(), // How many coins spent
  startedAt: timestamp("startedAt"),
  endedAt: timestamp("endedAt"),
  status: mysqlEnum("status", ["pending", "active", "completed", "expired"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type SegaGameSession = typeof segaGameSessions.$inferSelect;
export type InsertSegaGameSession = typeof segaGameSessions.$inferInsert;

/**
 * Push Subscriptions - store Web Push API subscriptions for notifications
 */
export const pushSubscriptions = mysqlTable("pushSubscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  endpoint: text("endpoint").notNull(),
  p256dh: text("p256dh").notNull(), // Public key for encryption
  auth: text("auth").notNull(), // Authentication token
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PushSubscription = typeof pushSubscriptions.$inferSelect;
export type InsertPushSubscription = typeof pushSubscriptions.$inferInsert;


/**
 * Child Locations - GPS tracking for children
 * Stores real-time location data sent by child's device
 */
export const childLocations = mysqlTable("childLocations", {
  id: int("id").autoincrement().primaryKey(),
  childId: int("childId").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  accuracy: int("accuracy"), // Accuracy in meters
  altitude: decimal("altitude", { precision: 10, scale: 2 }), // Altitude in meters
  speed: decimal("speed", { precision: 6, scale: 2 }), // Speed in m/s
  heading: decimal("heading", { precision: 6, scale: 2 }), // Heading in degrees
  timestamp: timestamp("timestamp").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChildLocation = typeof childLocations.$inferSelect;
export type InsertChildLocation = typeof childLocations.$inferInsert;

/**
 * Geofences - Safe zones defined by parents
 * Used to alert parents when child leaves designated areas
 */
export const geofences = mysqlTable("geofences", {
  id: int("id").autoincrement().primaryKey(),
  parentId: int("parentId").notNull(),
  childId: int("childId").notNull(),
  name: varchar("name", { length: 255 }).notNull(), // e.g., "Home", "School"
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  radiusMeters: int("radiusMeters").notNull(), // Radius in meters
  isActive: boolean("isActive").default(true).notNull(),
  alertOnExit: boolean("alertOnExit").default(true).notNull(), // Send notification when child leaves
  alertOnEnter: boolean("alertOnEnter").default(false).notNull(), // Send notification when child enters
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Geofence = typeof geofences.$inferSelect;
export type InsertGeofence = typeof geofences.$inferInsert;

/**
 * Geofence Violations - track when child leaves safe zones
 */
export const geofenceViolations = mysqlTable("geofenceViolations", {
  id: int("id").autoincrement().primaryKey(),
  geofenceId: int("geofenceId").notNull(),
  childId: int("childId").notNull(),
  parentId: int("parentId").notNull(),
  violationType: mysqlEnum("violationType", ["exit", "enter"]).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  distanceFromGeofence: int("distanceFromGeofence"), // Distance in meters when violation occurred
  notificationSent: boolean("notificationSent").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GeofenceViolation = typeof geofenceViolations.$inferSelect;
export type InsertGeofenceViolation = typeof geofenceViolations.$inferInsert;
