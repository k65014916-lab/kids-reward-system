import { eq, desc, and, inArray, gte, count, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, User, users, 
  parents, Parent, InsertParent,
  children, InsertChild, Child,
  rewards, InsertReward, Reward,
  tasks, InsertTask, Task,
  transactions, InsertTransaction, Transaction,
  settings, InsertSetting, Setting,
  rewardClaims, InsertRewardClaim, RewardClaim,
  taskProofs, InsertTaskProof, TaskProof,
  parentChildren, InsertParentChild, ParentChild,
  achievements, InsertAchievement, Achievement,
  childAchievements, InsertChildAchievement, ChildAchievement,
  messages, InsertMessage, Message,
  dailyChallenges, InsertDailyChallenge, DailyChallenge,
  dailyChallengeCompletions, InsertDailyChallengeCompletion, DailyChallengeCompletion,
  activityLogs, InsertActivityLog, ActivityLog,
  taskCompletions, InsertTaskCompletion, TaskCompletion,
  rewardPurchases, InsertRewardPurchase, RewardPurchase,
  rewardLikes, InsertRewardLike, RewardLike,
  viewedTasks, InsertViewedTask, ViewedTask,
  viewedRewards, InsertViewedReward, ViewedReward,
  parentViewedTasks, InsertParentViewedTask, ParentViewedTask,
  parentViewedRewards, InsertParentViewedReward, ParentViewedReward,
  penalties, InsertPenalty, Penalty,
  penaltyHistory, InsertPenaltyHistory, PenaltyHistory,
  segaRoms, InsertSegaRom, SegaRom,
  segaGameSessions, InsertSegaGameSession, SegaGameSession,
  pushSubscriptions, InsertPushSubscription, PushSubscription,
  childLocations, InsertChildLocation, ChildLocation,
  geofences, InsertGeofence, Geofence,
  geofenceViolations, InsertGeofenceViolation, GeofenceViolation
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============= USER FUNCTIONS =============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}



// ============= CHILD FUNCTIONS =============
export async function createChild(child: InsertChild): Promise<Child> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(children).values(child);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(children).where(eq(children.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getChildren(parentId?: number): Promise<Child[]> {
  const db = await getDb();
  if (!db) return [];
  
  if (parentId) {
    return await db.select().from(children).where(eq(children.parentId, parentId));
  }
  return await db.select().from(children);
}

export async function getChildById(id: number): Promise<Child | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(children).where(eq(children.id, id)).limit(1);
  return result[0];
}

export async function getChildByUserId(userId: number): Promise<Child | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(children).where(eq(children.userId, userId)).limit(1);
  return result[0];
}

export async function updateChildBalance(childId: number, newBalance: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(children).set({ coinBalance: newBalance }).where(eq(children.id, childId));
}

export async function updateChild(id: number, data: Partial<InsertChild>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(children).set(data).where(eq(children.id, id));
}

// ============= REWARD FUNCTIONS =============
export async function createReward(reward: InsertReward): Promise<Reward> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(rewards).values(reward);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(rewards).where(eq(rewards.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getRewards(): Promise<Reward[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(rewards).orderBy(desc(rewards.createdAt));
}

export async function getRewardsByParentId(parentId: number, publishedOnly = false): Promise<Reward[]> {
  const db = await getDb();
  if (!db) return [];
  
  if (publishedOnly) {
    return await db.select().from(rewards)
      .where(and(eq(rewards.parentId, parentId), eq(rewards.published, true)))
      .orderBy(desc(rewards.createdAt));
  }
  
  return await db.select().from(rewards).where(eq(rewards.parentId, parentId)).orderBy(desc(rewards.createdAt));
}

export async function getRewardDrafts(parentId: number): Promise<Reward[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(rewards)
    .where(and(eq(rewards.parentId, parentId), eq(rewards.published, false)))
    .orderBy(desc(rewards.createdAt));
}

export async function getPublishedRewards(parentId: number): Promise<Reward[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(rewards)
    .where(and(eq(rewards.parentId, parentId), eq(rewards.published, true)))
    .orderBy(desc(rewards.createdAt));
}

export async function getRewardById(id: number): Promise<Reward | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(rewards).where(eq(rewards.id, id)).limit(1);
  return result[0];
}

export async function updateReward(id: number, data: Partial<InsertReward>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(rewards).set(data).where(eq(rewards.id, id));
}

export async function deleteReward(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(rewards).where(eq(rewards.id, id));
}

// ============= TASK FUNCTIONS =============
export async function createTask(task: InsertTask): Promise<Task> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(tasks).values(task);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(tasks).where(eq(tasks.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getTasks(): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
}

export async function getTasksByParentId(parentId: number, publishedOnly = false): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  
  if (publishedOnly) {
    return await db.select().from(tasks)
      .where(and(eq(tasks.parentId, parentId), eq(tasks.published, true)))
      .orderBy(desc(tasks.createdAt));
  }
  
  return await db.select().from(tasks).where(eq(tasks.parentId, parentId)).orderBy(desc(tasks.createdAt));
}

export async function getTaskDrafts(parentId: number): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(tasks)
    .where(and(eq(tasks.parentId, parentId), eq(tasks.published, false)))
    .orderBy(desc(tasks.createdAt));
}

export async function getPublishedTasks(parentId: number): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(tasks)
    .where(and(eq(tasks.parentId, parentId), eq(tasks.published, true)))
    .orderBy(desc(tasks.createdAt));
}

export async function getTaskById(id: number): Promise<Task | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
  return result[0];
}

export async function updateTask(id: number, data: Partial<InsertTask>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(tasks).set(data).where(eq(tasks.id, id));
}

export async function deleteTask(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(tasks).where(eq(tasks.id, id));
}

// ============= TRANSACTION FUNCTIONS =============
export async function createTransaction(transaction: InsertTransaction): Promise<Transaction> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(transactions).values(transaction);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(transactions).where(eq(transactions.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getTransactionsByChild(childId: number): Promise<Transaction[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(transactions).where(eq(transactions.childId, childId)).orderBy(desc(transactions.createdAt));
}

export async function getAllTransactions(): Promise<Transaction[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(transactions).orderBy(desc(transactions.createdAt));
}

// ============= SETTINGS FUNCTIONS =============
export async function getSetting(key: string): Promise<string | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return result[0]?.value;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(settings).values({ key, value }).onDuplicateKeyUpdate({
    set: { value, updatedAt: new Date() },
  });
}

export async function getAllSettings(): Promise<Setting[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(settings);
}

// ============= REWARD CLAIM FUNCTIONS =============
export async function createRewardClaim(claim: InsertRewardClaim): Promise<RewardClaim> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(rewardClaims).values(claim);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(rewardClaims).where(eq(rewardClaims.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getRewardClaimsByChild(childId: number): Promise<RewardClaim[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(rewardClaims).where(eq(rewardClaims.childId, childId)).orderBy(desc(rewardClaims.claimedAt));
}

export async function updateRewardClaim(id: number, data: Partial<InsertRewardClaim>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(rewardClaims).set(data).where(eq(rewardClaims.id, id));
}

// ============= TASK PROOF FUNCTIONS =============
export async function createTaskProof(proof: InsertTaskProof): Promise<TaskProof> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(taskProofs).values(proof);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(taskProofs).where(eq(taskProofs.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getTaskProofsByTask(taskId: number): Promise<TaskProof[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(taskProofs).where(eq(taskProofs.taskId, taskId)).orderBy(desc(taskProofs.submittedAt));
}

export async function getTaskProofsByChild(childId: number): Promise<TaskProof[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(taskProofs).where(eq(taskProofs.childId, childId)).orderBy(desc(taskProofs.submittedAt));
}

export async function getTaskProof(id: number): Promise<TaskProof | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(taskProofs).where(eq(taskProofs.id, id)).limit(1);
  return result[0];
}

export async function updateTaskProof(id: number, data: Partial<InsertTaskProof>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(taskProofs).set(data).where(eq(taskProofs.id, id));
}

// Get tasks that have pending or submitted proofs awaiting review
export async function getTasksWithPendingProofs(): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  
  // Get all tasks that have submitted proofs
  const proofsWithSubmitted = await db
    .select({ taskId: taskProofs.taskId })
    .from(taskProofs)
    .where(eq(taskProofs.status, 'submitted'));
  
  if (proofsWithSubmitted.length === 0) return [];
  
  const taskIds = proofsWithSubmitted.map(p => p.taskId);
  
  // Get the actual tasks
  const result = await db.select().from(tasks).where(
    inArray(tasks.id, taskIds)
  );
  
  return result;
}

// Update all proofs for a task to a specific status
export async function updateTaskProofStatus(taskId: number, status: 'submitted' | 'approved' | 'rejected'): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(taskProofs).set({ status, reviewedAt: new Date() }).where(eq(taskProofs.taskId, taskId));
}

export async function updateChildRating(childId: number, ratingDelta: number): Promise<{ oldRating: number; newRating: number; oldRank: number; newRank: number; rankUp: boolean }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const child = await getChildById(childId);
  if (!child) throw new Error("Child not found");
  
  const oldRating = child.rating;
  const newRating = Math.max(0, oldRating + ratingDelta);
  const oldRank = child.rank;
  
  // Calculate new rank based on rating
  const { getRankNumber } = await import("../shared/ranks");
  const newRank = getRankNumber(newRating);
  
  await db.update(children).set({ 
    rating: newRating,
    rank: newRank
  }).where(eq(children.id, childId));
  
  return {
    oldRating,
    newRating,
    oldRank,
    newRank,
    rankUp: newRank > oldRank
  };
}


// ============= PARENT FUNCTIONS =============
export async function getOrCreateParent(userId: number, userName: string, userEmail?: string): Promise<Parent> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if parent already exists
  const existing = await db.select().from(parents).where(eq(parents.userId, userId)).limit(1);
  if (existing[0]) {
    return existing[0];
  }
  
  // Create new parent
  const result = await db.insert(parents).values({
    userId,
    name: userName,
    email: userEmail,
  });
  
  const insertedId = result[0].insertId as number;
  const inserted = await db.select().from(parents).where(eq(parents.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getParentByUserId(userId: number): Promise<Parent | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(parents).where(eq(parents.userId, userId)).limit(1);
  return result[0];
}

export async function getParentById(id: number): Promise<Parent | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(parents).where(eq(parents.id, id)).limit(1);
  return result[0];
}

export async function updateParentTaskHeader(parentId: number, taskHeaderText: string): Promise<Parent | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  await db.update(parents).set({ taskHeaderText }).where(eq(parents.id, parentId));
  return await getParentById(parentId);
}

export async function getTasksByChild(childId: number): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(tasks).where(eq(tasks.childId, childId)).orderBy(desc(tasks.createdAt));
}


// ============= PARENT-CHILD RELATIONSHIP FUNCTIONS =============
export async function assignChildToParent(parentId: number, childId: number): Promise<ParentChild> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(parentChildren).values({ parentId, childId });
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(parentChildren).where(eq(parentChildren.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getChildrenByParent(parentId: number): Promise<Child[]> {
  const db = await getDb();
  if (!db) return [];
  
  // Get children by two methods:
  // 1. Direct parentId in children table (primary method)
  // 2. Via parentChildren junction table (for multiple parents)
  const directChildren = await db.select().from(children).where(eq(children.parentId, parentId));
  
  // Get children from parentChildren table
  const assignments = await db.select({ childId: parentChildren.childId }).from(parentChildren).where(eq(parentChildren.parentId, parentId));
  const junctionChildIds = assignments.map(a => a.childId);
  
  // Combine and deduplicate
  const allChildIds = new Set<number>();
  directChildren.forEach(c => allChildIds.add(c.id));
  junctionChildIds.forEach(id => allChildIds.add(id));
  
  if (allChildIds.size === 0) return [];
  
  return await db.select().from(children).where(inArray(children.id, Array.from(allChildIds)));
}

export async function getParentsByChild(childId: number): Promise<Parent[]> {
  const db = await getDb();
  if (!db) return [];
  
  // Get all parent IDs assigned to this child
  const allParentIds = new Set<number>();
  
  // 1. Get primary parent from children.parentId
  const child = await db.select().from(children).where(eq(children.id, childId)).limit(1);
  if (child.length > 0 && child[0].parentId) {
    allParentIds.add(child[0].parentId);
  }
  
  // 2. Get co-parents from parentChildren table
  const assignments = await db.select({ parentId: parentChildren.parentId }).from(parentChildren).where(eq(parentChildren.childId, childId));
  assignments.forEach(a => allParentIds.add(a.parentId));
  
  if (allParentIds.size === 0) return [];
  
  const parentIds = Array.from(allParentIds);
  return await db.select().from(parents).where(inArray(parents.id, parentIds));
}

export async function removeChildFromParent(parentId: number, childId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(parentChildren).where(and(eq(parentChildren.parentId, parentId), eq(parentChildren.childId, childId)));
}

export async function linkParentToChild(parentId: number, childId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getParentChildRelationship(parentId, childId);
  if (!existing) {
    await db.insert(parentChildren).values({ parentId, childId });
  }
}

export async function getParentChildRelationship(parentId: number, childId: number): Promise<ParentChild | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(parentChildren).where(and(eq(parentChildren.parentId, parentId), eq(parentChildren.childId, childId))).limit(1);
  return result[0];
}


export async function getAllParents(): Promise<Parent[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(parents).orderBy(desc(parents.createdAt));
}


export async function getUserById(userId: number): Promise<User | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result[0];
}


export async function updateUserStatus(userId: number, status: 'undefined' | 'parent' | 'child'): Promise<User | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.update(users).set({ status }).where(eq(users.id, userId));
  return await getUserById(userId);
}

export async function getAllUsers(): Promise<User[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(users).orderBy(desc(users.createdAt));
}




// Link user account to child profile
export async function linkUserToChild(childId: number, userId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(children).set({ userId }).where(eq(children.id, childId));
}


// ============= TASK STATISTICS FUNCTIONS =============
export async function getTaskStatsByChild(childId: number): Promise<{
  totalTasks: number;
  completedTasks: number;
  availableTasks: number;
  selectedTasks: number;
}> {
  const db = await getDb();
  if (!db) return { totalTasks: 0, completedTasks: 0, availableTasks: 0, selectedTasks: 0 };
  
  const allTasks = await db.select().from(tasks).where(eq(tasks.childId, childId));
  
  return {
    totalTasks: allTasks.length,
    completedTasks: allTasks.filter(t => t.status === 'verified').length,
    availableTasks: allTasks.filter(t => t.status === 'available').length,
    selectedTasks: allTasks.filter(t => t.status === 'selected').length,
  };
}

export async function getCoinEarningsThisWeek(childId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const txs = await db.select()
    .from(transactions)
    .where(and(eq(transactions.childId, childId), gte(transactions.createdAt, weekAgo)))
    .orderBy(desc(transactions.createdAt));
  
  return txs.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
}


export async function getRewardClaimById(id: number): Promise<RewardClaim | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(rewardClaims).where(eq(rewardClaims.id, id)).limit(1);
  return result[0];
}

export async function getPendingRewardClaimsByChildren(childIds: number[]): Promise<RewardClaim[]> {
  const db = await getDb();
  if (!db) return [];
  
  if (childIds.length === 0) return [];
  
  return await db.select().from(rewardClaims)
    .where(and(inArray(rewardClaims.childId, childIds), eq(rewardClaims.status, 'pending')))
    .orderBy(desc(rewardClaims.claimedAt));
}


// ============= ACHIEVEMENT FUNCTIONS =============
export async function createAchievement(achievement: InsertAchievement): Promise<Achievement> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(achievements).values(achievement);
  const id = result[0].insertId as number;
  const created = await db.select().from(achievements).where(eq(achievements.id, id)).limit(1);
  return created[0];
}

export async function getAchievements(): Promise<Achievement[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(achievements).orderBy(achievements.category);
}

export async function getAchievementByKey(key: string): Promise<Achievement | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(achievements).where(eq(achievements.key, key)).limit(1);
  return result[0];
}

export async function getChildAchievements(childId: number): Promise<(ChildAchievement & { achievement: Achievement })[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    id: childAchievements.id,
    childId: childAchievements.childId,
    achievementId: childAchievements.achievementId,
    unlockedAt: childAchievements.unlockedAt,
    achievement: achievements,
  })
  .from(childAchievements)
  .innerJoin(achievements, eq(childAchievements.achievementId, achievements.id))
  .where(eq(childAchievements.childId, childId))
  .orderBy(desc(childAchievements.unlockedAt));
  
  return result as any;
}

export async function hasAchievement(childId: number, achievementKey: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const achievement = await getAchievementByKey(achievementKey);
  if (!achievement) return false;
  
  const result = await db.select().from(childAchievements)
    .where(and(eq(childAchievements.childId, childId), eq(childAchievements.achievementId, achievement.id)))
    .limit(1);
  
  return result.length > 0;
}

export async function unlockAchievement(childId: number, achievementKey: string): Promise<ChildAchievement | null> {
  const db = await getDb();
  if (!db) return null;
  
  const achievement = await getAchievementByKey(achievementKey);
  if (!achievement) return null;
  
  // Check if already unlocked
  const existing = await db.select().from(childAchievements)
    .where(and(eq(childAchievements.childId, childId), eq(childAchievements.achievementId, achievement.id)))
    .limit(1);
  
  if (existing.length > 0) return existing[0];
  
  // Unlock the achievement
  const result = await db.insert(childAchievements).values({
    childId,
    achievementId: achievement.id,
  });
  
  const id = result[0].insertId as number;
  const created = await db.select().from(childAchievements).where(eq(childAchievements.id, id)).limit(1);
  return created[0];
}

export async function seedAchievements(): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  const defaultAchievements: InsertAchievement[] = [
    {
      key: "first_100_coins",
      title: "Первые 100 монет",
      description: "Заработай 100 монет",
      icon: "💰",
      category: "coins",
      unlockCondition: "Earn 100 coins",
      conditionValue: 100,
      rarity: "common",
    },
    {
      key: "first_500_coins",
      title: "500 монет",
      description: "Заработай 500 монет",
      icon: "💵",
      category: "coins",
      unlockCondition: "Earn 500 coins",
      conditionValue: 500,
      rarity: "uncommon",
    },
    {
      key: "first_1000_coins",
      title: "1000 монет",
      description: "Заработай 1000 монет",
      icon: "💴",
      category: "coins",
      unlockCondition: "Earn 1000 coins",
      conditionValue: 1000,
      rarity: "rare",
    },
    {
      key: "perfect_week",
      title: "Идеальная неделя",
      description: "Выполни все задачи в течение недели",
      icon: "🌟",
      category: "weekly",
      unlockCondition: "Complete all tasks in a week",
      rarity: "rare",
    },
    {
      key: "task_master",
      title: "Мастер задач",
      description: "Выполни 50 задач",
      icon: "🎯",
      category: "tasks",
      unlockCondition: "Complete 50 tasks",
      conditionValue: 50,
      rarity: "epic",
    },
    {
      key: "first_task",
      title: "Первый шаг",
      description: "Выполни свою первую задачу",
      icon: "👣",
      category: "tasks",
      unlockCondition: "Complete first task",
      conditionValue: 1,
      rarity: "common",
    },
    {
      key: "speedrunner",
      title: "Спидраннер",
      description: "Выполни 10 задач за день",
      icon: "⚡",
      category: "tasks",
      unlockCondition: "Complete 10 tasks in one day",
      conditionValue: 10,
      rarity: "epic",
    },
    {
      key: "collector",
      title: "Коллекционер",
      description: "Разблокируй 5 достижений",
      icon: "🏆",
      category: "special",
      unlockCondition: "Unlock 5 achievements",
      conditionValue: 5,
      rarity: "legendary",
    },
  ];
  
  for (const achievement of defaultAchievements) {
    const existing = await getAchievementByKey(achievement.key);
    if (!existing) {
      await createAchievement(achievement);
    }
  }
}


// ============= MESSAGE FUNCTIONS =============
export async function sendMessage(message: InsertMessage): Promise<Message | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(messages).values(message);
    const id = (result as any).insertId;
    return getMessageById(id);
  } catch (error) {
    console.error("[Database] Failed to send message:", error);
    return null;
  }
}

export async function getMessageById(id: number): Promise<Message | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.select().from(messages).where(eq(messages.id, id)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("[Database] Failed to get message:", error);
    return null;
  }
}

export async function getConversation(childId: number, parentId: number): Promise<Message[]> {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db
      .select()
      .from(messages)
      .where(and(eq(messages.childId, childId), eq(messages.parentId, parentId)))
      .orderBy(messages.createdAt);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get conversation:", error);
    return [];
  }
}

export async function markMessagesAsRead(childId: number, parentId: number, senderType: "parent" | "child"): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  try {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.childId, childId),
          eq(messages.parentId, parentId),
          eq(messages.senderType, senderType === "parent" ? "child" : "parent")
        )
      );
  } catch (error) {
    console.error("[Database] Failed to mark messages as read:", error);
  }
}

export async function getUnreadMessageCount(childId: number, parentId: number, senderType: "parent" | "child"): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  try {
    const result = await db
      .select({ count: count() })
      .from(messages)
      .where(
        and(
          eq(messages.childId, childId),
          eq(messages.parentId, parentId),
          eq(messages.senderType, senderType === "parent" ? "child" : "parent"),
          eq(messages.isRead, false)
        )
      );
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[Database] Failed to get unread count:", error);
    return 0;
  }
}


// ============= DAILY CHALLENGE FUNCTIONS =============
export async function getDailyChallenges(childId: number, date?: Date): Promise<DailyChallenge[]> {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const targetDate = date ? new Date(date) : new Date();
    const dateStr = targetDate.toISOString().split('T')[0]; // YYYY-MM-DD format
    
    const result = await db
      .select()
      .from(dailyChallenges)
      .where(and(
        eq(dailyChallenges.childId, childId),
        eq(dailyChallenges.date, dateStr as any)
      ));
    return result;
  } catch (error) {
    console.error("[Database] Failed to get daily challenges:", error);
    return [];
  }
}

export async function createDailyChallenge(challenge: InsertDailyChallenge): Promise<DailyChallenge | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(dailyChallenges).values(challenge);
    const id = (result as any).insertId;
    const created = await db.select().from(dailyChallenges).where(eq(dailyChallenges.id, id)).limit(1);
    return created[0] || null;
  } catch (error) {
    console.error("[Database] Failed to create daily challenge:", error);
    return null;
  }
}

export async function completeDailyChallenge(
  childId: number,
  challengeId: number,
  coinsEarned: number,
  streakDays: number
): Promise<DailyChallengeCompletion | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(dailyChallengeCompletions).values({
      childId,
      challengeId,
      coinsEarned,
      streakDays,
      completedAt: new Date(),
    });
    const id = (result as any).insertId;
    const completion = await db
      .select()
      .from(dailyChallengeCompletions)
      .where(eq(dailyChallengeCompletions.id, id))
      .limit(1);
    return completion[0] || null;
  } catch (error) {
    console.error("[Database] Failed to complete daily challenge:", error);
    return null;
  }
}

export async function getStreak(childId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  try {
    // Get the most recent completion
    const result = await db
      .select()
      .from(dailyChallengeCompletions)
      .where(eq(dailyChallengeCompletions.childId, childId))
      .orderBy(desc(dailyChallengeCompletions.completedAt))
      .limit(1);
    
    if (!result[0]) return 0;
    
    const lastCompletion = result[0];
    const today = new Date();
    const lastDate = new Date(lastCompletion.completedAt);
    
    // Check if last completion was today or yesterday
    const daysDiff = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) {
      // Completed today, return current streak
      return lastCompletion.streakDays;
    } else if (daysDiff === 1) {
      // Completed yesterday, streak continues
      return lastCompletion.streakDays;
    } else {
      // Streak broken
      return 0;
    }
  } catch (error) {
    console.error("[Database] Failed to get streak:", error);
    return 0;
  }
}

export async function checkDailyChallengeCompleted(childId: number, challengeId: number, date?: Date): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  try {
    const targetDate = date ? new Date(date) : new Date();
    const dateStr = targetDate.toISOString().split('T')[0];
    
    const result = await db
      .select()
      .from(dailyChallengeCompletions)
      .where(and(
        eq(dailyChallengeCompletions.childId, childId),
        eq(dailyChallengeCompletions.challengeId, challengeId)
      ))
      .limit(1);
    
    return result.length > 0;
  } catch (error) {
    console.error("[Database] Failed to check completion:", error);
    return false;
  }
}


// ============= ACTIVITY LOGGING FUNCTIONS =============
export async function createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(activityLogs).values(log);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(activityLogs).where(eq(activityLogs.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getActivityLogsByParent(parentId: number, limit: number = 100): Promise<ActivityLog[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(activityLogs)
    .where(eq(activityLogs.parentId, parentId))
    .orderBy(desc(activityLogs.createdAt))
    .limit(limit);
}

export async function getActivityLogsByAdmin(limit: number = 500, offset: number = 0): Promise<ActivityLog[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(activityLogs)
    .orderBy(desc(activityLogs.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getActivityLogsByUser(userId: number, limit: number = 100): Promise<ActivityLog[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(activityLogs)
    .where(eq(activityLogs.userId, userId))
    .orderBy(desc(activityLogs.createdAt))
    .limit(limit);
}

export async function getActivityLogsByChild(childId: number, limit: number = 100): Promise<ActivityLog[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(activityLogs)
    .where(eq(activityLogs.childId, childId))
    .orderBy(desc(activityLogs.createdAt))
    .limit(limit);
}

export async function getActivityLogsCount(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: count() }).from(activityLogs);
  return result[0]?.count || 0;
}


// ===== Task Completions =====
export async function createTaskCompletion(input: InsertTaskCompletion): Promise<TaskCompletion> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(taskCompletions).values(input);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(taskCompletions).where(eq(taskCompletions.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getPendingTaskCompletions(parentId: number): Promise<(TaskCompletion & { task: Task; child: Child })[]> {
  const db = await getDb();
  if (!db) return [];
  
  const completions = await db
    .select()
    .from(taskCompletions)
    .where(and(eq(taskCompletions.parentId, parentId), eq(taskCompletions.status, 'pending')))
    .orderBy(desc(taskCompletions.submittedAt));
  
  // Fetch related tasks and children
  const result = [];
  for (const completion of completions) {
    const task = await getTaskById(completion.taskId);
    const child = await getChildById(completion.childId);
    if (task && child) {
      result.push({ ...completion, task, child });
    }
  }
  return result;
}

export async function approveTaskCompletion(completionId: number, parentId: number): Promise<TaskCompletion> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const completion = await db.select().from(taskCompletions).where(eq(taskCompletions.id, completionId)).limit(1);
  if (!completion[0] || completion[0].parentId !== parentId) {
    throw new Error("Unauthorized");
  }
  
  await db.update(taskCompletions).set({
    status: 'approved',
    approvedAt: new Date()
  }).where(eq(taskCompletions.id, completionId));
  
  const updated = await db.select().from(taskCompletions).where(eq(taskCompletions.id, completionId)).limit(1);
  return updated[0]!;
}

export async function rejectTaskCompletion(completionId: number, parentId: number, reason: string): Promise<TaskCompletion> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const completion = await db.select().from(taskCompletions).where(eq(taskCompletions.id, completionId)).limit(1);
  if (!completion[0] || completion[0].parentId !== parentId) {
    throw new Error("Unauthorized");
  }
  
  await db.update(taskCompletions).set({
    status: 'rejected',
    rejectionReason: reason
  }).where(eq(taskCompletions.id, completionId));
  
  const updated = await db.select().from(taskCompletions).where(eq(taskCompletions.id, completionId)).limit(1);
  return updated[0]!;
}

// ===== Reward Purchases =====
export async function createRewardPurchase(input: InsertRewardPurchase): Promise<RewardPurchase> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(rewardPurchases).values(input);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(rewardPurchases).where(eq(rewardPurchases.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getPendingRewardPurchases(parentId: number): Promise<(RewardPurchase & { reward: Reward; child: Child })[]> {
  const db = await getDb();
  if (!db) return [];
  
  const purchases = await db
    .select()
    .from(rewardPurchases)
    .where(and(eq(rewardPurchases.parentId, parentId), eq(rewardPurchases.status, 'pending')))
    .orderBy(desc(rewardPurchases.requestedAt));
  
  // Fetch related rewards and children
  const result = [];
  for (const purchase of purchases) {
    const reward = await getRewardById(purchase.rewardId);
    const child = await getChildById(purchase.childId);
    if (reward && child) {
      result.push({ ...purchase, reward, child });
    }
  }
  return result;
}

export async function approveRewardPurchase(purchaseId: number, parentId: number): Promise<RewardPurchase> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const purchase = await db.select().from(rewardPurchases).where(eq(rewardPurchases.id, purchaseId)).limit(1);
  if (!purchase[0] || purchase[0].parentId !== parentId) {
    throw new Error("Unauthorized");
  }
  
  await db.update(rewardPurchases).set({
    status: 'approved',
    approvedAt: new Date()
  }).where(eq(rewardPurchases.id, purchaseId));
  
  const updated = await db.select().from(rewardPurchases).where(eq(rewardPurchases.id, purchaseId)).limit(1);
  return updated[0]!;
}

export async function rejectRewardPurchase(purchaseId: number, parentId: number, reason: string): Promise<RewardPurchase> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const purchase = await db.select().from(rewardPurchases).where(eq(rewardPurchases.id, purchaseId)).limit(1);
  if (!purchase[0] || purchase[0].parentId !== parentId) {
    throw new Error("Unauthorized");
  }
  
  await db.update(rewardPurchases).set({
    status: 'rejected',
    rejectionReason: reason
  }).where(eq(rewardPurchases.id, purchaseId));
  
  const updated = await db.select().from(rewardPurchases).where(eq(rewardPurchases.id, purchaseId)).limit(1);
  return updated[0]!;
}


// ===== Parent Management =====
export async function createParent(input: InsertParent): Promise<Parent> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(parents).values(input);
  const insertedId = Number(result[0].insertId);
  
  const inserted = await db.select().from(parents).where(eq(parents.id, insertedId)).limit(1);
  return inserted[0]!;
}


// ============= ADMIN FUNCTIONS =============
export async function getAllTasks() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(tasks);
}

export async function getAllRewards() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(rewards);
}


// ============= REWARD LIKE FUNCTIONS =============
export async function getRewardLike(rewardId: number, childId: number): Promise<RewardLike | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(rewardLikes).where(
    and(eq(rewardLikes.rewardId, rewardId), eq(rewardLikes.childId, childId))
  ).limit(1);
  return result[0];
}

export async function createRewardLike(rewardId: number, childId: number, parentId: number, isLiked: boolean, viewCount: number): Promise<RewardLike> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const insertData: InsertRewardLike = {
    rewardId,
    childId,
    parentId,
    isLiked,
    viewCount,
  };
  
  const result = await db.insert(rewardLikes).values(insertData);
  const inserted = await db.select().from(rewardLikes).where(eq(rewardLikes.id, result[0].insertId as number)).limit(1);
  return inserted[0]!;
}

export async function updateRewardLikeViewCount(likeId: number, newViewCount: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.update(rewardLikes).set({ viewCount: newViewCount }).where(eq(rewardLikes.id, likeId));
}

export async function updateRewardLikeStatus(likeId: number, isLiked: boolean): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.update(rewardLikes).set({ isLiked }).where(eq(rewardLikes.id, likeId));
}

export async function getRewardStats(rewardId: number): Promise<{ totalViews: number; totalLikes: number }> {
  const db = await getDb();
  if (!db) return { totalViews: 0, totalLikes: 0 };
  
  const likes = await db.select().from(rewardLikes).where(eq(rewardLikes.rewardId, rewardId));
  
  const totalViews = likes.reduce((sum, like) => sum + like.viewCount, 0);
  const totalLikes = likes.filter(like => like.isLiked).length;
  
  return { totalViews, totalLikes };
}


// ===== VIEWED ITEMS TRACKING =====

export async function markTaskAsViewed(taskId: number, childId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  // Check if already viewed
  const existing = await db.select().from(viewedTasks)
    .where(and(eq(viewedTasks.taskId, taskId), eq(viewedTasks.childId, childId)))
    .limit(1);
  
  // Only insert if not already viewed
  if (existing.length === 0) {
    await db.insert(viewedTasks).values({ taskId, childId });
  }
}

export async function markRewardAsViewed(rewardId: number, childId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  // Check if already viewed
  const existing = await db.select().from(viewedRewards)
    .where(and(eq(viewedRewards.rewardId, rewardId), eq(viewedRewards.childId, childId)))
    .limit(1);
  
  // Only insert if not already viewed
  if (existing.length === 0) {
    await db.insert(viewedRewards).values({ rewardId, childId });
  }
}

export async function markTaskAsViewedByParent(taskId: number, parentId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  // Check if already viewed
  const existing = await db.select().from(parentViewedTasks)
    .where(and(eq(parentViewedTasks.taskId, taskId), eq(parentViewedTasks.parentId, parentId)))
    .limit(1);
  
  // Only insert if not already viewed
  if (existing.length === 0) {
    await db.insert(parentViewedTasks).values({ taskId, parentId });
  }
}

export async function markRewardAsViewedByParent(rewardId: number, parentId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  // Check if already viewed
  const existing = await db.select().from(parentViewedRewards)
    .where(and(eq(parentViewedRewards.rewardId, rewardId), eq(parentViewedRewards.parentId, parentId)))
    .limit(1);
  
  // Only insert if not already viewed
  if (existing.length === 0) {
    await db.insert(parentViewedRewards).values({ rewardId, parentId });
  }
}

export async function getUnviewedTasksCount(childId: number, parentId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  // Get all tasks for this child's parent
  const allTasks = await db.select({ id: tasks.id })
    .from(tasks)
    .where(eq(tasks.parentId, parentId));
  
  // Get viewed tasks for this child
  const viewedTaskIds = await db.select({ taskId: viewedTasks.taskId })
    .from(viewedTasks)
    .where(eq(viewedTasks.childId, childId));
  
  const viewedIds = new Set(viewedTaskIds.map(v => v.taskId));
  const unviewedCount = allTasks.filter(t => !viewedIds.has(t.id)).length;
  
  return unviewedCount;
}

export async function getUnviewedRewardsCount(childId: number, parentId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  // Get all rewards for this child's parent
  const allRewards = await db.select({ id: rewards.id })
    .from(rewards)
    .where(eq(rewards.parentId, parentId));
  
  // Get viewed rewards for this child
  const viewedRewardIds = await db.select({ rewardId: viewedRewards.rewardId })
    .from(viewedRewards)
    .where(eq(viewedRewards.childId, childId));
  
  const viewedIds = new Set(viewedRewardIds.map(v => v.rewardId));
  const unviewedCount = allRewards.filter(r => !viewedIds.has(r.id)).length;
  
  return unviewedCount;
}

export async function getUnviewedTasksCountForParent(parentId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  // Get all tasks created by this parent
  const allTasks = await db.select({ id: tasks.id })
    .from(tasks)
    .where(eq(tasks.parentId, parentId));
  
  // Get viewed tasks by this parent
  const viewedTaskIds = await db.select({ taskId: parentViewedTasks.taskId })
    .from(parentViewedTasks)
    .where(eq(parentViewedTasks.parentId, parentId));
  
  const viewedIds = new Set(viewedTaskIds.map(v => v.taskId));
  const unviewedCount = allTasks.filter(t => !viewedIds.has(t.id)).length;
  
  return unviewedCount;
}

export async function getUnviewedRewardsCountForParent(parentId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  // Get all rewards created by this parent
  const allRewards = await db.select({ id: rewards.id })
    .from(rewards)
    .where(eq(rewards.parentId, parentId));
  
  // Get viewed rewards by this parent
  const viewedRewardIds = await db.select({ rewardId: parentViewedRewards.rewardId })
    .from(parentViewedRewards)
    .where(eq(parentViewedRewards.parentId, parentId));
  
  const viewedIds = new Set(viewedRewardIds.map(v => v.rewardId));
  const unviewedCount = allRewards.filter(r => !viewedIds.has(r.id)).length;
  
  return unviewedCount;
}

export async function isTaskViewed(taskId: number, childId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const viewed = await db.select().from(viewedTasks)
    .where(and(eq(viewedTasks.taskId, taskId), eq(viewedTasks.childId, childId)))
    .limit(1);
  
  return viewed.length > 0;
}

export async function isRewardViewed(rewardId: number, childId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const viewed = await db.select().from(viewedRewards)
    .where(and(eq(viewedRewards.rewardId, rewardId), eq(viewedRewards.childId, childId)))
    .limit(1);
  
  return viewed.length > 0;
}

export async function isTaskViewedByParent(taskId: number, parentId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const viewed = await db.select().from(parentViewedTasks)
    .where(and(eq(parentViewedTasks.taskId, taskId), eq(parentViewedTasks.parentId, parentId)))
    .limit(1);
  
  return viewed.length > 0;
}

export async function isRewardViewedByParent(rewardId: number, parentId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const viewed = await db.select().from(parentViewedRewards)
    .where(and(eq(parentViewedRewards.rewardId, rewardId), eq(parentViewedRewards.parentId, parentId)))
    .limit(1);
  
  return viewed.length > 0;
}



// ============= TEMPORARY TASKS FUNCTIONS =============

/**
 * Get all expired tasks that haven't been marked as expired yet
 */
export async function getExpiredTasks(): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  
  const now = new Date();
  return await db.select().from(tasks).where(
    and(
      eq(tasks.isTemporary, true),
      sql`${tasks.expiresAt} < ${now}`,
      sql`${tasks.status} != 'expired'`
    )
  );
}

/**
 * Mark a task as expired
 */
export async function markTaskAsExpired(taskId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  await db.update(tasks)
    .set({ status: 'expired' })
    .where(eq(tasks.id, taskId));
}

/**
 * Log expired task in activity logs
 */
export async function logExpiredTask(parentId: number, taskId: number, coinValue: number, taskTitle: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const task = await db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
  if (!task[0]) throw new Error('Task not found');
  
  await db.insert(activityLogs).values({
    userId: 0, // System action
    parentId,
    childId: task[0].childId || undefined,
    action: 'task_expired',
    actionType: 'task_expired',
    details: JSON.stringify({
      taskId,
      taskTitle,
      coinValue,
      reason: 'Task expired - child did not accept within time limit'
    }),
  });
}

/**
 * Get available tasks for a child (excluding expired ones)
 */
export async function getAvailableTasksForChild(childId: number): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  
  const now = new Date();
  return await db.select().from(tasks).where(
    and(
      eq(tasks.childId, childId),
      eq(tasks.published, true),
      sql`(${tasks.isTemporary} = false OR (${tasks.isTemporary} = true AND ${tasks.expiresAt} > ${now}))`,
      sql`${tasks.status} IN ('available', 'selected')`
    )
  );
}

/**
 * Get time remaining for a temporary task (in milliseconds)
 */
export async function getTaskTimeRemaining(taskId: number): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;
  
  const task = await db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
  if (!task[0] || !task[0].expiresAt) return null;
  
  const expiresAt = new Date(task[0].expiresAt).getTime();
  const now = Date.now();
  const remaining = expiresAt - now;
  
  return remaining > 0 ? remaining : 0;
}


// ============= PENALTIES FUNCTIONS =============

export async function getAllPenalties() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(penalties).where(eq(penalties.isActive, true));
}

export async function getPenaltyById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const [penalty] = await db.select().from(penalties).where(eq(penalties.id, id));
  return penalty;
}

export async function applyPenalty(data: { penaltyId: number; childId: number; parentId: number; coinAmount: number; comment?: string }) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  const [result] = await db.insert(penaltyHistory).values({
    penaltyId: data.penaltyId,
    childId: data.childId,
    parentId: data.parentId,
    coinAmount: data.coinAmount,
    comment: data.comment || null,
  });
  return result;
}

export async function getPenaltyHistoryByChild(childId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(penaltyHistory).where(eq(penaltyHistory.childId, childId)).orderBy(desc(penaltyHistory.createdAt));
}

export async function getPenalties() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(penalties).where(eq(penalties.isActive, true));
}

export async function createPenalty(data: InsertPenalty) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  const [result] = await db.insert(penalties).values(data);
  return { id: result.insertId, ...data };
}

export async function updatePenalty(id: number, data: Partial<InsertPenalty>) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  await db.update(penalties).set(data).where(eq(penalties.id, id));
}

export async function deletePenalty(id: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  await db.update(penalties).set({ isActive: false }).where(eq(penalties.id, id));
}

export async function createPenaltyHistory(data: InsertPenaltyHistory) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  const [result] = await db.insert(penaltyHistory).values(data);
  return { id: result.insertId, ...data };
}

export async function getPenaltyHistoryByParent(parentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(penaltyHistory).where(eq(penaltyHistory.parentId, parentId)).orderBy(desc(penaltyHistory.createdAt));
}


// ============= SEGA ROM FUNCTIONS =============
export async function createSegaRom(rom: InsertSegaRom): Promise<SegaRom> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(segaRoms).values(rom);
  const [newRom] = await db.select().from(segaRoms).where(eq(segaRoms.id, Number(result.insertId)));
  return newRom;
}

export async function getSegaRomsByParent(parentId: number): Promise<SegaRom[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(segaRoms).where(eq(segaRoms.parentId, parentId));
}

export async function getAllActiveSegaRoms(): Promise<SegaRom[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(segaRoms).where(eq(segaRoms.isActive, true));
}

export async function getSegaRomById(id: number): Promise<SegaRom | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const [rom] = await db.select().from(segaRoms).where(eq(segaRoms.id, id));
  return rom;
}

export async function updateSegaRom(id: number, updates: Partial<InsertSegaRom>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(segaRoms).set(updates).where(eq(segaRoms.id, id));
}

export async function deleteSegaRom(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(segaRoms).where(eq(segaRoms.id, id));
}

// ============= SEGA GAME SESSION FUNCTIONS =============
export async function createSegaGameSession(session: InsertSegaGameSession): Promise<SegaGameSession> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(segaGameSessions).values(session);
  const [newSession] = await db.select().from(segaGameSessions).where(eq(segaGameSessions.id, Number(result.insertId)));
  return newSession;
}

export async function getSegaGameSessionsByChild(childId: number): Promise<SegaGameSession[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(segaGameSessions).where(eq(segaGameSessions.childId, childId));
}

export async function getActiveSegaGameSession(childId: number): Promise<SegaGameSession | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const [session] = await db.select().from(segaGameSessions)
    .where(and(eq(segaGameSessions.childId, childId), eq(segaGameSessions.status, 'active')));
  return session;
}

export async function updateSegaGameSession(id: number, updates: Partial<InsertSegaGameSession>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(segaGameSessions).set(updates).where(eq(segaGameSessions.id, id));
}


// ============= PUSH SUBSCRIPTION FUNCTIONS =============
export async function createPushSubscription(data: InsertPushSubscription): Promise<PushSubscription> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(pushSubscriptions).values(data);
  const [newSub] = await db.select().from(pushSubscriptions).where(eq(pushSubscriptions.id, Number(result.insertId)));
  return newSub;
}

export async function getPushSubscriptionsByUserId(userId: number): Promise<PushSubscription[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
}

export async function deletePushSubscription(userId: number, endpoint: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(pushSubscriptions)
    .where(and(eq(pushSubscriptions.userId, userId), eq(pushSubscriptions.endpoint, endpoint)));
}

export async function getAllPushSubscriptions(): Promise<PushSubscription[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(pushSubscriptions);
}


// ============= LOCATION TRACKING FUNCTIONS =============
export async function updateChildLocation(location: InsertChildLocation): Promise<ChildLocation | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(childLocations).values(location);
    const id = (result as any).insertId;
    return getChildLocationById(id);
  } catch (error) {
    console.error("[Database] Failed to update child location:", error);
    return null;
  }
}

export async function getChildLocationById(id: number): Promise<ChildLocation | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.select().from(childLocations).where(eq(childLocations.id, id)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("[Database] Failed to get child location:", error);
    return null;
  }
}

export async function getLatestChildLocation(childId: number): Promise<ChildLocation | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db
      .select()
      .from(childLocations)
      .where(eq(childLocations.childId, childId))
      .orderBy(desc(childLocations.createdAt))
      .limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("[Database] Failed to get latest child location:", error);
    return null;
  }
}

export async function getChildLocationHistory(childId: number, hoursBack: number = 24): Promise<ChildLocation[]> {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const cutoffTime = new Date(Date.now() - hoursBack * 60 * 60 * 1000);
    const result = await db
      .select()
      .from(childLocations)
      .where(
        and(
          eq(childLocations.childId, childId),
          gte(childLocations.createdAt, cutoffTime)
        )
      )
      .orderBy(childLocations.createdAt);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get child location history:", error);
    return [];
  }
}

// ============= GEOFENCE FUNCTIONS =============
export async function createGeofence(geofence: InsertGeofence): Promise<Geofence | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(geofences).values(geofence);
    const id = (result as any).insertId;
    return getGeofenceById(id);
  } catch (error) {
    console.error("[Database] Failed to create geofence:", error);
    return null;
  }
}

export async function getGeofenceById(id: number): Promise<Geofence | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.select().from(geofences).where(eq(geofences.id, id)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("[Database] Failed to get geofence:", error);
    return null;
  }
}

export async function getChildGeofences(childId: number): Promise<Geofence[]> {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db
      .select()
      .from(geofences)
      .where(and(eq(geofences.childId, childId), eq(geofences.isActive, true)));
    return result;
  } catch (error) {
    console.error("[Database] Failed to get child geofences:", error);
    return [];
  }
}

export async function getParentGeofences(parentId: number): Promise<Geofence[]> {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db
      .select()
      .from(geofences)
      .where(eq(geofences.parentId, parentId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to get parent geofences:", error);
    return [];
  }
}

export async function updateGeofence(id: number, updates: Partial<Geofence>): Promise<Geofence | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    await db.update(geofences).set(updates).where(eq(geofences.id, id));
    return getGeofenceById(id);
  } catch (error) {
    console.error("[Database] Failed to update geofence:", error);
    return null;
  }
}

export async function deleteGeofence(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  try {
    await db.delete(geofences).where(eq(geofences.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete geofence:", error);
    return false;
  }
}

// ============= GEOFENCE VIOLATION FUNCTIONS =============
export async function recordGeofenceViolation(violation: InsertGeofenceViolation): Promise<GeofenceViolation | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(geofenceViolations).values(violation);
    const id = (result as any).insertId;
    return getGeofenceViolationById(id);
  } catch (error) {
    console.error("[Database] Failed to record geofence violation:", error);
    return null;
  }
}

export async function getGeofenceViolationById(id: number): Promise<GeofenceViolation | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.select().from(geofenceViolations).where(eq(geofenceViolations.id, id)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("[Database] Failed to get geofence violation:", error);
    return null;
  }
}

export async function getChildGeofenceViolations(childId: number, hoursBack: number = 24): Promise<GeofenceViolation[]> {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const cutoffTime = new Date(Date.now() - hoursBack * 60 * 60 * 1000);
    const result = await db
      .select()
      .from(geofenceViolations)
      .where(
        and(
          eq(geofenceViolations.childId, childId),
          gte(geofenceViolations.createdAt, cutoffTime)
        )
      )
      .orderBy(desc(geofenceViolations.createdAt));
    return result;
  } catch (error) {
    console.error("[Database] Failed to get child geofence violations:", error);
    return [];
  }
}

export async function markViolationNotified(violationId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  try {
    await db
      .update(geofenceViolations)
      .set({ notificationSent: true })
      .where(eq(geofenceViolations.id, violationId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to mark violation as notified:", error);
    return false;
  }
}
