import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { eq } from "drizzle-orm";
import { dailyChallenges } from "../drizzle/schema";
import { notifyOwner } from "./_core/notification";
import { storagePut } from "./storage";
import { COOKIE_NAME } from "@shared/const";


// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  test: router({
    parentCheck: protectedProcedure.query(async ({ ctx }) => {
      console.log('[test.parentCheck] User:', ctx.user.id, ctx.user.name, ctx.user.status);
      const parent = await db.getParentByUserId(ctx.user.id);
      console.log('[test.parentCheck] Parent:', parent?.id, parent?.name);
      return { userId: ctx.user.id, parentId: parent?.id, parentName: parent?.name };
    }),
  }),

  auth: router({
    me: publicProcedure.query(async opts => {
      const user = opts.ctx.user;
      // Just return user without auto-creating parent profile
      // Parent profile should only be created when admin explicitly assigns the role
      return user;
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============= CHILD ROUTES =============
  child: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      // If user is a child, return their own profile
      if (ctx.user.status === 'child') {
        const childProfile = await db.getChildByUserId(ctx.user.id);
        return childProfile ? [childProfile] : [];
      }
      // If user is a parent/admin, return their children
      const parent = await db.getParentByUserId(ctx.user.id);
      // Don't auto-create parent - return empty if parent doesn't exist
      if (!parent) return [];
      return await db.getChildrenByParent(parent.id);
    }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        coinBalance: z.number().default(0),
      }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        // Require parent profile to exist - don't auto-create
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You must be assigned as a parent first' });
        }
        const child = await db.createChild({
          parentId: parent.id,
          name: input.name,
          coinBalance: input.coinBalance,
          rating: 0,
          rank: 1,
        });
        await db.assignChildToParent(parent.id, child.id);
        return child;
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        coinBalance: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        return await db.updateChild(id, updates);
      }),

    getProfile: publicProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
      const child = await db.getChildByUserId(ctx.user.id);
      // Return child profile if exists, otherwise return null (will be handled by frontend)
      return child || null;
    }),
    
    createFromUser: adminProcedure
      .input(z.object({
        userId: z.number(),
        parentId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const user = await db.getUserById(input.userId);
        if (!user) throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        
        const parent = await db.getParentById(input.parentId);
        if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent not found' });
        
        // Check if child profile already exists for this user
        const existingChild = await db.getChildByUserId(input.userId);
        if (existingChild) {
          // Just assign existing child to parent
          await db.assignChildToParent(input.parentId, existingChild.id);
          return existingChild;
        }
        
        const child = await db.createChild({
          parentId: input.parentId,
          name: user.name || 'Child',
          coinBalance: 0,
          rating: 0,
          rank: 1,
          userId: input.userId, // Link child to user account
        });
        
        // Update user status to 'child'
        await db.updateUserStatus(input.userId, 'child');
        
        await db.assignChildToParent(input.parentId, child.id);
        return child;
      }),

    getAnalytics: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN' });
        const rel = await db.getParentChildRelationship(parent.id, input.childId);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN' });
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND' });
        const tasks = await db.getTasksByChild(input.childId);
        const completedCount = tasks.filter(t => t.status === 'completed').length;
        const pendingCount = tasks.filter(t => t.status === 'available' || t.status === 'selected').length;
        return { childId: child.id, name: child.name, coinBalance: child.coinBalance, rating: child.rating, rank: child.rank, totalTasks: tasks.length, completedTasks: completedCount, pendingTasks: pendingCount };
      }),
    leaderboard: protectedProcedure.query(async ({ ctx }) => {
      const children = await db.getChildren();
      const leaderboardData = await Promise.all(
        children.map(async (child: any) => {
          const achievements = await db.getChildAchievements(child.id);
          return {
            id: child.id,
            name: child.name,
            coinBalance: child.coinBalance,
            rating: child.rating,
            achievementsCount: achievements.length,
          };
        })
      );
      const sorted = leaderboardData.sort((a: any, b: any) => {
        if (b.coinBalance !== a.coinBalance) {
          return b.coinBalance - a.coinBalance;
        }
        return b.achievementsCount - a.achievementsCount;
      });
      return sorted.map((child: any, index: number) => ({
        ...child,
        rank: index + 1,
      }));
    }),
  }),

  // ============= REWARD ROUTES =============
  reward: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
      
      // Check if user is a child
      if (ctx.user.status === 'child') {
        // Get child profile
        const child = await db.getChildByUserId(ctx.user.id);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
        
        // Get all parents of this child (from parentChildren junction table)
        const parents = await db.getParentsByChild(child.id);
        if (parents.length === 0) throw new TRPCError({ code: 'NOT_FOUND', message: 'No parent assigned to this child' });
        
        // Get all rewards from all parents of this child
        const allRewards: any[] = [];
        for (const parent of parents) {
          const rewards = await db.getRewardsByParentId(parent.id);
          allRewards.push(...rewards);
        }
        
        return allRewards.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
      
      // User is a parent - get their rewards AND rewards from co-parents of their shared children
      const parent = await db.getParentByUserId(ctx.user.id);
      if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'You must be assigned as a parent first' });
      
      // Get all children of this parent
      const myChildren = await db.getChildrenByParent(parent.id);
      if (myChildren.length === 0) {
        // No children, return empty list
        return [];
      }
      
      // Get all co-parents for each child
      const allParentIds = new Set<number>();
      allParentIds.add(parent.id); // Include own ID
      
      for (const child of myChildren) {
        const coParents = await db.getParentsByChild(child.id);
        for (const coParent of coParents) {
          allParentIds.add(coParent.id);
        }
      }
      
      // Get all rewards from all parent IDs
      const allRewards: any[] = [];
      for (const parentId of Array.from(allParentIds)) {
        const rewards = await db.getRewardsByParentId(parentId);
        allRewards.push(...rewards);
      }
      
      return allRewards.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }),

    create: protectedProcedure
      .input(z.object({
        childId: z.number(),
        title: z.string(),
        description: z.string().optional(),
        coinPrice: z.number().min(0),
        isFree: z.boolean().optional().default(false),
        imageUrl: z.string().optional(),
        videoUrl: z.string().optional(),
        customSoundUrl: z.string().optional(),
        isAvailable: z.boolean().optional().default(true),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You must be assigned as a parent first' });
        }
        // If isFree is true, set coinPrice to 0
        const rewardData = {
          ...input,
          coinPrice: input.isFree ? 0 : input.coinPrice,
          parentId: parent.id,
          published: true
        };
        return await db.createReward(rewardData);
      }),



    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        coinPrice: z.number().optional(),
        imageUrl: z.string().optional(),
        videoUrl: z.string().optional(),
        customSoundUrl: z.string().optional(),
        isAvailable: z.boolean().optional(),
        published: z.boolean().optional(),
        childId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'You must be assigned as a parent first' });
        
        // Verify parent owns this reward
        const reward = await db.getRewardById(input.id);
        if (!reward || reward.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        const { id, childId, ...updates } = input;
        return await db.updateReward(id, updates);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'You must be assigned as a parent first' });
        
        const reward = await db.getRewardById(input.id);
        if (!reward || reward.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        return await db.deleteReward(input.id);
      }),

    purchase: protectedProcedure
      .input(z.object({ rewardId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        
        const child = await db.getChildByUserId(ctx.user.id);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });

        const reward = await db.getRewardById(input.rewardId);
        if (!reward) throw new TRPCError({ code: 'NOT_FOUND' });

        // Check coin balance only if not a free reward
        if (!reward.isFree && child.coinBalance < reward.coinPrice) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient coins' });
        }

        const claim = await db.createRewardClaim({
          childId: child.id,
          rewardId: input.rewardId,
          coinsCost: reward.isFree ? 0 : reward.coinPrice,
          status: reward.isFree ? 'approved' : 'pending',
        });

        // For free rewards, immediately create transaction
        if (reward.isFree) {
          await db.createTransaction({
            childId: child.id,
            amount: 0,
            type: 'reward_claim',
            description: 'Claimed free reward',
            relatedRewardId: reward.id,
          });
        }

        return { success: true, claimId: claim.id };
      }),

    approveClaim: protectedProcedure
      .input(z.object({ claimId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const claim = await db.getRewardClaimById(input.claimId);
        if (!claim) throw new TRPCError({ code: 'NOT_FOUND' });
        if (claim.status !== 'pending') throw new TRPCError({ code: 'BAD_REQUEST', message: 'Claim is not pending' });

        // Verify parent owns this claim (via child)
        const child = await db.getChildById(claim.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND' });
        
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        const rel = await db.getParentChildRelationship(parent.id, child.id);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not own this child' });

        const newBalance = child.coinBalance - claim.coinsCost;
        await db.updateChildBalance(claim.childId, newBalance);

        await db.createTransaction({
          childId: claim.childId,
          amount: -claim.coinsCost,
          type: 'reward_claim',
          description: 'Claimed reward (approved)',
          relatedRewardId: claim.rewardId,
        });

        await db.updateRewardClaim(input.claimId, {
          status: 'approved',
          approvedAt: new Date(),
        });

        return { success: true };
      }),

    rejectClaim: protectedProcedure
      .input(z.object({ claimId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const claim = await db.getRewardClaimById(input.claimId);
        if (!claim) throw new TRPCError({ code: 'NOT_FOUND' });
        if (claim.status !== 'pending') throw new TRPCError({ code: 'BAD_REQUEST', message: 'Claim is not pending' });

        // Verify parent owns this claim (via child)
        const child = await db.getChildById(claim.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND' });
        
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        const rel = await db.getParentChildRelationship(parent.id, child.id);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not own this child' });

        await db.updateRewardClaim(input.claimId, {
          status: 'rejected',
        });

        return { success: true };
      }),

    listPendingClaims: protectedProcedure
      .query(async ({ ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN' });

        const children = await db.getChildrenByParent(parent.id);
        const childIds = children.map(c => c.id);

        if (childIds.length === 0) return [];
        
        return await db.getPendingRewardClaimsByChildren(childIds);
      }),
    trackView: protectedProcedure
      .input(z.object({
        rewardId: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        const child = await db.getChildByUserId(ctx.user.id);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
        const reward = await db.getRewardById(input.rewardId);
        if (!reward) throw new TRPCError({ code: 'NOT_FOUND', message: 'Reward not found' });
        const existing = await db.getRewardLike(input.rewardId, child.id);
        if (existing) {
          await db.updateRewardLikeViewCount(existing.id, existing.viewCount + 1);
        } else {
          await db.createRewardLike(input.rewardId, child.id, reward.parentId, false, 1);
        }
        return { success: true };
      }),
    toggleLike: protectedProcedure
      .input(z.object({
        rewardId: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        const child = await db.getChildByUserId(ctx.user.id);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
        const reward = await db.getRewardById(input.rewardId);
        if (!reward) throw new TRPCError({ code: 'NOT_FOUND', message: 'Reward not found' });
        const existing = await db.getRewardLike(input.rewardId, child.id);
        if (existing) {
          await db.updateRewardLikeStatus(existing.id, !existing.isLiked);
        } else {
          await db.createRewardLike(input.rewardId, child.id, reward.parentId, true, 1);
        }
        return { success: true };
      }),
    getStats: protectedProcedure
      .input(z.object({
        rewardId: z.number(),
      }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        const stats = await db.getRewardStats(input.rewardId);
        return stats;
      }),

    markAsViewed: protectedProcedure
      .input(z.object({
        rewardId: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        
        if (ctx.user.status === 'child') {
          const child = await db.getChildByUserId(ctx.user.id);
          if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
          await db.markRewardAsViewed(input.rewardId, child.id);
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
          await db.markRewardAsViewedByParent(input.rewardId, parent.id);
        }
        
        return { success: true };
      }),

    getUnviewedCount: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
      
      if (ctx.user.status === 'child') {
        const child = await db.getChildByUserId(ctx.user.id);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
        
        const parents = await db.getParentsByChild(child.id);
        if (parents.length === 0) return 0;
        
        let totalUnviewed = 0;
        for (const parent of parents) {
          const count = await db.getUnviewedRewardsCount(child.id, parent.id);
          totalUnviewed += count;
        }
        return totalUnviewed;
      } else {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
        return await db.getUnviewedRewardsCountForParent(parent.id);
      }
    }),

    isNew: protectedProcedure
      .input(z.object({
        rewardId: z.number(),
      }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        
        if (ctx.user.status === 'child') {
          const child = await db.getChildByUserId(ctx.user.id);
          if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
          const viewed = await db.isRewardViewed(input.rewardId, child.id);
          return !viewed;
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
          const viewed = await db.isRewardViewedByParent(input.rewardId, parent.id);
          return !viewed;
        }
      }),

  }),

  // ============= TASK ROUTES =============
  task: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
      const parent = await db.getParentByUserId(ctx.user.id);
      if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
      const tasks = await db.getTasksByParentId(parent.id);
      return tasks;
    }),

    listByChild: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input, ctx }) => {
        const child = await db.getChildById(input.childId);
        if (!child) return [];
        
        // Allow child to see only their own tasks
        if (ctx.user.status === 'child') {
          // Child can only see their own profile's tasks
          const childProfile = await db.getChildByUserId(ctx.user.id);
          if (!childProfile || childProfile.id !== input.childId) {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          }
          return await db.getTasksByChild(input.childId);
        }
        
        // Allow parent to see their children's tasks
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        const rel = await db.getParentChildRelationship(parent.id, input.childId);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        return await db.getTasksByChild(input.childId);
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        coinReward: z.number().min(1),
        childId: z.number().optional(),
        imageUrl: z.string().optional(),
        audioUrl: z.string().optional(),
        taskLink: z.string().optional(),
        isHot: z.boolean().optional(),
        customSoundUrl: z.string().optional(),
        isTemporary: z.boolean().optional(),
        durationMinutes: z.number().min(1).optional(),
        isRecurring: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found. Please create a parent profile first.' });
        }
        
        // Calculate expiration time if temporary
        let expiresAt: Date | null = null;
        if (input.isTemporary && input.durationMinutes) {
          expiresAt = new Date(Date.now() + input.durationMinutes * 60 * 1000);
        }
        
        // Create as draft (published=false, childId optional)
        return await db.createTask({
          parentId: parent.id,
          title: input.title,
          description: input.description,
          coinReward: input.coinReward,
          childId: input.childId || null,
          type: 'parent_created',
          status: 'available',
          imageUrl: input.imageUrl,
          audioUrl: input.audioUrl,
          taskLink: input.taskLink,
          isHot: input.isHot || false,
          customSoundUrl: input.customSoundUrl,
          published: false,
          isTemporary: input.isTemporary || false,
          isRecurring: input.isRecurring || false,
          expiresAt,
        });
      }),

    listDrafts: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
      const parent = await db.getParentByUserId(ctx.user.id);
      if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'You must be assigned as a parent first' });
      
      const drafts = await db.getTaskDrafts(parent.id);
      return drafts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }),

    publish: protectedProcedure
      .input(z.object({
        id: z.number(),
        childId: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'You must be assigned as a parent first' });
        
        const task = await db.getTaskById(input.id);
        if (!task || task.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        // Publish the task with childId
        return await db.updateTask(input.id, { published: true, childId: input.childId });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        coinReward: z.number().optional(),
        imageUrl: z.string().optional(),
        audioUrl: z.string().optional(),
        taskLink: z.string().optional(),
        isHot: z.boolean().optional(),
        customSoundUrl: z.string().optional(),
        childId: z.number().optional(),
        published: z.boolean().optional(),
        isReposting: z.boolean().optional(),
        isTemporary: z.boolean().optional(),
        durationMinutes: z.number().min(1).optional(),
        isRecurring: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You must be assigned as a parent first' });
        }
        const task = await db.getTaskById(input.id);
        if (!task || task.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        const { id, childId, isReposting, durationMinutes, isTemporary, ...updates } = input;
        
        // Calculate expiration time if temporary
        let expiresAt: Date | null | undefined = undefined;
        if (isTemporary !== undefined) {
          if (isTemporary && durationMinutes) {
            expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);
          } else if (!isTemporary) {
            expiresAt = null;
          }
        }
        
        // If reposting, reset status to available
        if (isReposting) {
          const updateData: any = { ...updates, status: 'available', isTemporary };
          if (expiresAt !== undefined) updateData.expiresAt = expiresAt;
          return await db.updateTask(id, updateData);
        }
        const updateData: any = { ...updates, isTemporary };
        if (expiresAt !== undefined) updateData.expiresAt = expiresAt;
        return await db.updateTask(id, updateData);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You must be assigned as a parent first' });
        }
        const task = await db.getTaskById(input.id);
        if (!task || task.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        return await db.deleteTask(input.id);
      }),

    markComplete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.updateTask(input.id, { status: 'completed' });
      }),

    select: publicProcedure
      .input(z.object({ taskId: z.number(), childId: z.number() }))
      .mutation(async ({ input }) => {
        return await db.updateTask(input.taskId, { status: 'selected' });
      }),

    complete: publicProcedure
      .input(z.object({ taskId: z.number(), childId: z.number() }))
      .mutation(async ({ input }) => {
        return await db.updateTask(input.taskId, { status: 'completed' });
      }),

    submitProof: publicProcedure
      .input(z.object({
        taskId: z.number(),
        childId: z.number(),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const task = await db.getTaskById(input.taskId);
        if (!task) throw new TRPCError({ code: 'NOT_FOUND' });

        const proof = await db.createTaskProof({
          taskId: input.taskId,
          childId: input.childId,
          comment: input.comment || '',
          status: 'submitted',
        });
        
        // Send notification to parent
        const child = await db.getChildById(input.childId);
        if (child) {
          await notifyOwner({
            title: `🎯 Task Completed: ${task.title}`,
            content: `${child.name} has completed the task "${task.title}" and is waiting for verification.${input.comment ? `\n\nChild's comment: ${input.comment}` : ''}`,
          });
        }
        
        return proof;
      }),

    listPendingProofs: publicProcedure.query(async () => {
      return await db.getTasksWithPendingProofs();
    }),

    getPendingProofs: protectedProcedure.query(async ({ ctx }) => {
      // Get parent's children
      const parent = await db.getParentByUserId(ctx.user.id);
      if (!parent) return [];
      
      const parentChildren = await db.getChildrenByParent(parent.id);
      const childIds = parentChildren.map(c => c.id);
      
      if (childIds.length === 0) return [];
      
      // Get all pending proofs for parent's children
      const allProofs: any[] = [];
      for (const childId of childIds) {
        const proofs = await db.getTaskProofsByChild(childId);
        // Filter: only submitted proofs with existing tasks
        for (const proof of proofs) {
          if (proof.status === 'submitted') {
            const task = await db.getTaskById(proof.taskId);
            if (task) {
              allProofs.push(proof);
            }
          }
        }
      }
      
      return allProofs;
    }),

    verify: protectedProcedure
      .input(z.object({
        taskId: z.number(),
        approved: z.boolean(),
      }))
      .mutation(async ({ input, ctx }) => {
        const task = await db.getTaskById(input.taskId);
        if (!task) throw new TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
        
        // Verify parent owns this task
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        if (task.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not own this task' });
        }
        
        // Check if there's a submitted proof for this task
        const proofs = await db.getTaskProofsByTask(input.taskId);
        const hasSubmittedProof = proofs.some(p => p.status === 'submitted');
        
        // Allow verification if task is completed OR has a submitted proof
        if (task.status !== 'completed' && !hasSubmittedProof) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Task must be completed first or have a submitted proof' });
        }
        
        let rankUpInfo = { rankUp: false, newRankIndex: 0 };
        
        if (input.approved) {
          // Award coins and rating
          const child = await db.getChildById(task.childId!);
          if (child) {
            const newBalance = child.coinBalance + task.coinReward;
            await db.updateChildBalance(child.id, newBalance);
            
            // Import rating constants
            const { TASK_COMPLETION_POINTS } = await import("../shared/ranks");
            
            // Update rating
            const ratingUpdate = await db.updateChildRating(child.id, TASK_COMPLETION_POINTS);
            rankUpInfo = { rankUp: ratingUpdate.rankUp, newRankIndex: ratingUpdate.newRating };
            
            await db.createTransaction({
              childId: child.id,
              amount: task.coinReward,
              type: 'task_completion',
              description: `Completed task: ${task.title}`,
              relatedTaskId: task.id,
            });
            
            // Notify if rank up
            if (ratingUpdate.rankUp) {
              const { getRankName } = await import("../shared/ranks");
              const newRankName = getRankName(ratingUpdate.newRating);
              await notifyOwner({
                title: `${child.name} reached new rank!`,
                content: `${child.name} has been promoted to ${newRankName}! Rating: ${ratingUpdate.newRating}`
              });
            }
          }
          
          // Update proof status to approved
          await db.updateTaskProofStatus(input.taskId, 'approved');
          
          // Handle recurring tasks: reset to available instead of creating duplicate
          if (task.isRecurring) {
            // Increment completion counter and reset task to available status
            const newCount = (task.completionCount || 0) + 1;
            await db.updateTask(input.taskId, { 
              status: 'available',
              completionCount: newCount 
            });
          } else {
            // Non-recurring tasks are marked as verified
            await db.updateTask(input.taskId, { status: 'verified' });
          }
        } else {
          // Deduct rating points
          const child = await db.getChildById(task.childId!);
          if (child) {
            const { TASK_REJECTION_POINTS } = await import("../shared/ranks");
            await db.updateChildRating(child.id, TASK_REJECTION_POINTS);
          }
          
          // Return task to available status so child can redo it
          await db.updateTask(input.taskId, { status: 'available' });
          
          // Update proof status to rejected
          await db.updateTaskProofStatus(input.taskId, 'rejected');
        }
        
        return { success: true, rankUp: rankUpInfo.rankUp, newRankIndex: rankUpInfo.newRankIndex };
      }),

    getVerified: protectedProcedure.query(async ({ ctx }) => {
      const parent = await db.getParentByUserId(ctx.user.id);
      if (!parent) return [];
      
      const tasks = await db.getTasksByParentId(parent.id);
      return tasks.filter(t => t.status === 'verified');
    }),

    markAsViewed: protectedProcedure
      .input(z.object({
        taskId: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        
        if (ctx.user.status === 'child') {
          const child = await db.getChildByUserId(ctx.user.id);
          if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
          await db.markTaskAsViewed(input.taskId, child.id);
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
          await db.markTaskAsViewedByParent(input.taskId, parent.id);
        }
        
        return { success: true };
      }),

    getUnviewedCount: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
      
      if (ctx.user.status === 'child') {
        const child = await db.getChildByUserId(ctx.user.id);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
        
        const parents = await db.getParentsByChild(child.id);
        if (parents.length === 0) return 0;
        
        let totalUnviewed = 0;
        for (const parent of parents) {
          const count = await db.getUnviewedTasksCount(child.id, parent.id);
          totalUnviewed += count;
        }
        return totalUnviewed;
      } else {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
        return await db.getUnviewedTasksCountForParent(parent.id);
      }
    }),

    isNew: protectedProcedure
      .input(z.object({
        taskId: z.number(),
      }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        
        if (ctx.user.status === 'child') {
          const child = await db.getChildByUserId(ctx.user.id);
          if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
          const viewed = await db.isTaskViewed(input.taskId, child.id);
          return !viewed;
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
          const viewed = await db.isTaskViewedByParent(input.taskId, parent.id);
          return !viewed;
        }
      }),

    checkExpiredTasks: publicProcedure.mutation(async () => {
      // Get all expired tasks that haven't been marked as expired yet
      const expiredTasks = await db.getExpiredTasks();
      
      for (const task of expiredTasks) {
        // Mark task as expired
        await db.markTaskAsExpired(task.id);
        
        // Log the expired task
        if (task.parentId) {
          await db.logExpiredTask(
            task.parentId,
            task.id,
            task.coinReward,
            task.title
          );
        }
      }
      
      return { expiredCount: expiredTasks.length };
    }),
  }),

  // ============= SETTINGS ROUTES =============
  settings: router({
    get: publicProcedure.query(async () => {
      return await db.getSetting('exchangeRate') || 1;
    }),

    getExchangeRate: publicProcedure.query(async () => {
      return await db.getSetting('exchangeRate') || 1;
    }),

    set: adminProcedure
      .input(z.object({ key: z.string(), value: z.any() }))
      .mutation(async ({ input }) => {
        await db.setSetting(input.key, String(input.value));
        return { success: true };
      }),
  }),

  // ============= UPLOAD ROUTES =============
  upload: router({
    rewardImage: protectedProcedure
      .input(z.object({
        filename: z.string(),
        base64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.base64, 'base64');
        const { url } = await storagePut(
          `reward-images/${Date.now()}-${input.filename}`,
          buffer,
          input.mimeType
        );
        return { url };
      }),

    rewardVideo: protectedProcedure
      .input(z.object({
        filename: z.string(),
        base64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.base64, 'base64');
        const { url } = await storagePut(
          `reward-videos/${Date.now()}-${input.filename}`,
          buffer,
          input.mimeType
        );
        return { url };
      }),

    taskProof: protectedProcedure
      .input(z.object({
        filename: z.string(),
        base64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.base64, 'base64');
        const { url } = await storagePut(
          `task-proofs/${Date.now()}-${input.filename}`,
          buffer,
          input.mimeType
        );
        return { url };
      }),

    childAvatar: protectedProcedure
      .input(z.object({
        filename: z.string(),
        base64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const buffer = Buffer.from(input.base64, 'base64');
        const { url } = await storagePut(
          `child-avatars/${ctx.user.id}-${Date.now()}-${input.filename}`,
          buffer,
          input.mimeType
        );
        
        // Update child profile with avatar URL
        const child = await db.getChildByUserId(ctx.user.id);
        if (child) {
          await db.updateChild(child.id, { avatarUrl: url });
        }
        
        return { url };
      }),

    taskImage: protectedProcedure
      .input(z.object({
        filename: z.string(),
        base64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.base64, 'base64');
        const { url } = await storagePut(
          `task-images/${Date.now()}-${input.filename}`,
          buffer,
          input.mimeType
        );
        return { url };
      }),
    
  }),

  // ============= TASK PROOF ROUTES =============
  taskProof: router({
    submit: protectedProcedure
      .input(z.object({
        taskId: z.number(),
        photoUrl: z.string().optional(),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const task = await db.getTaskById(input.taskId);
        if (!task) throw new TRPCError({ code: 'NOT_FOUND' });
        
        return await db.createTaskProof({
          taskId: input.taskId,
          childId: ctx.user.id,
          photoUrl: input.photoUrl,
          comment: input.comment || '',
          status: 'submitted',
        });
      }),
  }),

  // ============= TRANSACTION ROUTES =============
  transaction: router({
    listByChild: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        const rel = await db.getParentChildRelationship(parent.id, input.childId);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        return await db.getTransactionsByChild(input.childId);
      }),
    getByChild: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        const rel = await db.getParentChildRelationship(parent.id, input.childId);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        return await db.getTransactionsByChild(input.childId);
      }),

    listAll: publicProcedure.query(async () => {
      return await db.getAllTransactions();
    }),

    manual: adminProcedure
      .input(z.object({
        childId: z.number(),
        amount: z.number(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        const rel = await db.getParentChildRelationship(parent.id, input.childId);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND' });

        const newBalance = child.coinBalance + input.amount;
        await db.updateChildBalance(input.childId, newBalance);

        await db.createTransaction({
          childId: input.childId,
          amount: input.amount,
          type: input.amount > 0 ? 'manual_credit' : 'manual_debit',
          description: input.description || 'Manual transaction',
        });

        return { success: true, newBalance };
      }),
  }),

  // ============= ACTIVITY LOG ROUTES =============
  activityLog: router({
    listByChild: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        const rel = await db.getParentChildRelationship(parent.id, input.childId);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        return await db.getActivityLogsByChild(input.childId, 100);
      }),
  }),

  // ============= GAME ROUTES =============
  game: router({
    getStats: publicProcedure.query(async () => {
      const highScore = await db.getSetting('game_high_score');
      const totalGamesPlayed = await db.getSetting('game_total_played');
      return {
        highScore: highScore ? parseInt(highScore) : 0,
        totalGamesPlayed: totalGamesPlayed ? parseInt(totalGamesPlayed) : 0,
      };
    }),
    
    updateHighScore: publicProcedure
      .input(z.object({ score: z.number() }))
      .mutation(async ({ input }) => {
        const currentHighScore = await db.getSetting('game_high_score');
        const current = currentHighScore ? parseInt(currentHighScore) : 0;
        
        if (input.score > current) {
          await db.setSetting('game_high_score', input.score.toString());
        }
        
        const totalPlayed = await db.getSetting('game_total_played');
        const total = totalPlayed ? parseInt(totalPlayed) : 0;
        await db.setSetting('game_total_played', (total + 1).toString());
        
        return { success: true, newHighScore: input.score > current };
      }),
    
    earnCoins: publicProcedure
      .input(z.object({
        childId: z.number(),
        score: z.number(),
        coinsEarned: z.number(),
      }))
      .mutation(async ({ input }) => {
        if (input.coinsEarned <= 0) return { success: true, coinsAdded: 0 };
        
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        
        const newBalance = child.coinBalance + input.coinsEarned;
        await db.updateChildBalance(input.childId, newBalance);
        
        await db.createTransaction({
          childId: input.childId,
          amount: input.coinsEarned,
          type: 'game_reward',
          description: `Galaxy Shooter - Score: ${input.score}`,
        });
        
        return { success: true, coinsAdded: input.coinsEarned };
      }),
  }),

  admin: router({
    assignChildToParent: adminProcedure
      .input(z.object({
        parentId: z.number(),
        childId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const parent = await db.getParentById(input.parentId);
        if (!parent) throw new TRPCError({ code: 'NOT_FOUND' });
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND' });
        const existing = await db.getParentChildRelationship(input.parentId, input.childId);
        if (existing) throw new TRPCError({ code: 'BAD_REQUEST' });
        return await db.assignChildToParent(input.parentId, input.childId);
      }),
    
    removeChildFromParent: adminProcedure
      .input(z.object({
        parentId: z.number(),
        childId: z.number(),
      }))
      .mutation(async ({ input }) => {
        await db.removeChildFromParent(input.parentId, input.childId);
        return { success: true };
      }),
    
    listAllParents: adminProcedure.query(async () => {
      return await db.getAllParents();
    }),
    
    getParentChildren: adminProcedure
      .input(z.object({ parentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getChildrenByParent(input.parentId);
      }),
    
    updateUserStatus: adminProcedure
      .input(z.object({
        userId: z.number(),
        status: z.enum(['undefined', 'parent', 'child']),
      }))
      .mutation(async ({ input }) => {
        return await db.updateUserStatus(input.userId, input.status);
      }),
    
    getAllUsers: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),
    
    getSystemStats: adminProcedure.query(async () => {
      const users = await db.getAllUsers();
      const parents = await db.getAllParents();
      const children = await db.getChildren();
      const totalCoins = children.reduce((sum: number, child: any) => sum + (child.coinBalance || 0), 0);
      
      return {
        totalUsers: users.length,
        totalParents: parents.length,
        totalChildren: children.length,
        totalCoins,
      };
    }),
    
    assignUserRole: adminProcedure
      .input(z.object({
        userId: z.number(),
        status: z.enum(['parent', 'child']),
      }))
      .mutation(async ({ input }) => {
        await db.updateUserStatus(input.userId, input.status);
        const user = await db.getUserById(input.userId);
        if (!user) throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        
        if (input.status === 'parent') {
          // Create parent profile when assigning parent role
          const existingParent = await db.getParentByUserId(user.id);
          if (!existingParent) {
            await db.createParent({
              userId: user.id,
              name: user.name || 'Parent',
              email: user.email,
              coinBalance: 0,
            });
          }
        } else if (input.status === 'child') {
          // Create child profile when assigning child role
          const existingChild = await db.getChildByUserId(user.id);
          if (!existingChild) {
            await db.createChild({
              userId: user.id,
              name: user.name || 'Child',
              coinBalance: 0,
              rating: 0,
              rank: 1,
              parentId: 0,
            });
          }
        }
        return { success: true };
      }),
    
    linkChild: adminProcedure
      .input(z.object({
        parentId: z.number(),
        childId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const parent = await db.getParentById(input.parentId);
        if (!parent) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found. Please assign parent role first' });
        }
        
        // Find child profile by userId (not by child profile id)
        let child = await db.getChildByUserId(input.childId);
        if (!child) {
          const childUser = await db.getUserById(input.childId);
          if (!childUser) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child user not found' });
          // Create child profile WITHOUT parentId - use junction table instead
          child = await db.createChild({
            userId: input.childId,
            name: childUser.name || 'Child',
            coinBalance: 0,
            rating: 0,
            rank: 1,
            parentId: null,
          });
        }
        
        // Link using the child profile id, not the user id
        await db.linkParentToChild(input.parentId, child.id);
        return { success: true };
      }),
    
    unlinkChild: adminProcedure
      .input(z.object({
        childId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        
        // Remove all parent-child relationships for this child
        const parentRelationships = await db.getParentsByChild(input.childId);
        for (const parent of parentRelationships) {
          await db.removeChildFromParent(parent.id, input.childId);
        }
        
        return { success: true };
      }),
  }),

  // ============= ACHIEVEMENT ROUTES =============
  achievement: router({
    list: publicProcedure.query(async () => {
      return await db.getAchievements();
    }),

    getChildAchievements: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input, ctx }) => {
        const child = await db.getChildById(input.childId);
        if (!child) return [];
        
        if (ctx.user.status === 'child') {
          const childProfile = await db.getChildByUserId(ctx.user.id);
          if (!childProfile || childProfile.id !== input.childId) {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          }
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          const rel = await db.getParentChildRelationship(parent.id, input.childId);
          if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        
        return await db.getChildAchievements(input.childId);
      }),

    seedDefault: adminProcedure.mutation(async () => {
      await db.seedAchievements();
      return { success: true };
    }),
  }),

  // ============= PARENT ROUTES =============
  parent: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.status !== 'parent' && ctx.user.role !== 'admin') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can access this' });
      }
      
      const parent = await db.getParentByUserId(ctx.user.id);
      if (!parent) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
      }
      
      return parent;
    }),
    
    updateTaskHeader: protectedProcedure
      .input(z.object({
        taskHeaderText: z.string().min(1).max(255),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.status !== 'parent' && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can access this' });
        }
        
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
        }
        
        return await db.updateParentTaskHeader(parent.id, input.taskHeaderText);
      }),
    
    deductCoins: protectedProcedure
      .input(z.object({
        childId: z.number(),
        amount: z.number().min(1),
        comment: z.string().min(1).max(500),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.status !== 'parent' && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can access this' });
        }
        
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent profile not found' });
        }
        
        // Verify parent has access to this child
        const rel = await db.getParentChildRelationship(parent.id, input.childId);
        if (!rel) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied to this child' });
        }
        
        const child = await db.getChildById(input.childId);
        if (!child) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        }
        
        // Check if child has enough coins
        if (child.coinBalance < input.amount) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Child does not have enough coins' });
        }
        
        // Deduct coins from child
        const newBalance = child.coinBalance - input.amount;
        await db.updateChild(input.childId, { coinBalance: newBalance });
        
        // Log the deduction with comment
        await db.createActivityLog({
          userId: ctx.user.id,
          parentId: parent.id,
          childId: input.childId,
          action: `Deducted ${input.amount} coins`,
          actionType: 'coins_deducted',
          details: JSON.stringify({
            amount: input.amount,
            childName: child.name,
            newBalance: newBalance,
          }),
          comment: input.comment,
          createdAt: new Date(),
        });
        
        return { success: true, newBalance };
      }),
  }),
  
  // ============= MESSAGE ROUTES =============
  message: router({
    send: protectedProcedure
      .input(z.object({
        childId: z.number(),
        content: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        
        // Determine sender type and get parent ID
        let parentId: number;
        let senderType: 'parent' | 'child';
        
        if (ctx.user.status === 'child') {
          const childProfile = await db.getChildByUserId(ctx.user.id);
          if (!childProfile || childProfile.id !== input.childId) {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          }
          parentId = child.parentId || 0;
          senderType = 'child';
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          const rel = await db.getParentChildRelationship(parent.id, input.childId);
          if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          parentId = parent.id;
          senderType = 'parent';
        }
        
        const message = await db.sendMessage({
          childId: input.childId,
          parentId: parentId,
          senderId: ctx.user.id,
          senderType: senderType,
          content: input.content,
          isRead: false,
          createdAt: new Date(),
        });
        
        return message;
      }),
    
    list: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input, ctx }) => {
        const child = await db.getChildById(input.childId);
        if (!child) return [];
        
        // Determine parent ID based on user role
        let parentId: number;
        
        if (ctx.user.status === 'child') {
          const childProfile = await db.getChildByUserId(ctx.user.id);
          if (!childProfile || childProfile.id !== input.childId) {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          }
          parentId = child.parentId || 0;
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          const rel = await db.getParentChildRelationship(parent.id, input.childId);
          if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          parentId = parent.id;
        }
        
        return await db.getConversation(input.childId, parentId);
      }),
    
    markAsRead: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        
        // Determine parent ID and sender type
        let parentId: number;
        let senderType: 'parent' | 'child';
        
        if (ctx.user.status === 'child') {
          const childProfile = await db.getChildByUserId(ctx.user.id);
          if (!childProfile || childProfile.id !== input.childId) {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          }
          parentId = child.parentId || 0;
          senderType = 'child';
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          const rel = await db.getParentChildRelationship(parent.id, input.childId);
          if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          parentId = parent.id;
          senderType = 'parent';
        }
        
        await db.markMessagesAsRead(input.childId, parentId, senderType);
        return { success: true };
      }),
  }),

  
  dailyChallenge: router({
    list: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input, ctx }) => {
        const child = await db.getChildById(input.childId);
        if (!child) return [];
        if (ctx.user.status === 'child') {
          const childProfile = await db.getChildByUserId(ctx.user.id);
          if (!childProfile || childProfile.id !== input.childId) {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          }
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          const rel = await db.getParentChildRelationship(parent.id, input.childId);
          if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        return await db.getDailyChallenges(input.childId);
      }),
    
    complete: protectedProcedure
      .input(z.object({ childId: z.number(), challengeId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        if (ctx.user.status === 'child') {
          const childProfile = await db.getChildByUserId(ctx.user.id);
          if (!childProfile || childProfile.id !== input.childId) {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          }
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          const rel = await db.getParentChildRelationship(parent.id, input.childId);
          if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        const alreadyCompleted = await db.checkDailyChallengeCompleted(input.childId, input.challengeId);
        if (alreadyCompleted) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Challenge already completed today' });
        }
        const currentStreak = await db.getStreak(input.childId);
        const newStreak = currentStreak + 1;
        const dbInstance = await db.getDb();
        if (!dbInstance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database error' });
        const challengeResult = await dbInstance.select().from(dailyChallenges).where(eq(dailyChallenges.id, input.challengeId)).limit(1);
        if (!challengeResult || challengeResult.length === 0) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Challenge not found' });
        }
        const challenge = challengeResult[0];
        const baseReward = challenge.coinReward;
        const streakBonus = Math.min(challenge.streakBonus * newStreak, challenge.maxStreak * challenge.streakBonus);
        const totalCoins = baseReward + streakBonus;
        const completion = await db.completeDailyChallenge(input.childId, input.challengeId, totalCoins, newStreak);
        if (completion) {
          await db.updateChild(input.childId, { coinBalance: child.coinBalance + totalCoins });
          await db.createTransaction({ childId: input.childId, amount: totalCoins, type: 'daily_challenge', description: `Daily Challenge Completed (Streak: ${newStreak})` });
        }
        return completion;
      }),
    
    getStreak: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input, ctx }) => {
        const child = await db.getChildById(input.childId);
        if (!child) return 0;
        if (ctx.user.status === 'child') {
          const childProfile = await db.getChildByUserId(ctx.user.id);
          if (!childProfile || childProfile.id !== input.childId) {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          }
        } else {
          const parent = await db.getParentByUserId(ctx.user.id);
          if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
          const rel = await db.getParentChildRelationship(parent.id, input.childId);
          if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
         return await db.getStreak(input.childId);
      }),
    }),

  // ============= PENALTIES =============
  penalty: router({
    list: publicProcedure.query(async () => {
      return await db.getAllPenalties();
    }),

    historyByChild: protectedProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPenaltyHistoryByChild(input.childId);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        coinCost: z.number(),
        isVariable: z.boolean().optional(),
        emoji: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        const penalty = await db.createPenalty({
          name: input.name,
          description: input.description,
          coinCost: input.coinCost,
          isVariable: input.isVariable || false,
          emoji: input.emoji || '⚠️',
          isActive: true,
        });
        
        return penalty;
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string(),
        description: z.string().optional(),
        coinCost: z.number(),
        isVariable: z.boolean().optional(),
        emoji: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        await db.updatePenalty(input.id, {
          name: input.name,
          description: input.description,
          coinCost: input.coinCost,
          isVariable: input.isVariable,
          emoji: input.emoji,
        });
        
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        await db.deletePenalty(input.id);
        return { success: true };
      }),

    issuePenalty: protectedProcedure
      .input(z.object({
        penaltyId: z.number(),
        childId: z.number(),
        coinAmount: z.number().min(1),
        comment: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Get parent profile
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can apply penalties' });

        // Verify parent-child relationship
        const rel = await db.getParentChildRelationship(parent.id, input.childId);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });

        // Get penalty info
        const penalty = await db.getPenaltyById(input.penaltyId);
        if (!penalty) throw new TRPCError({ code: 'NOT_FOUND', message: 'Penalty not found' });

        // Get child
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });

        // Deduct coins from child
        const newBalance = Math.max(0, (child.coinBalance || 0) - input.coinAmount);
        await db.updateChildBalance(input.childId, newBalance);

        // Record penalty history
        await db.applyPenalty({
          penaltyId: input.penaltyId,
          childId: input.childId,
          parentId: parent.id,
          coinAmount: input.coinAmount,
          comment: input.comment,
        });

        // Log activity
        await db.createActivityLog({
          userId: ctx.user.id,
          childId: input.childId,
          parentId: parent.id,
          action: 'penalty_applied',
          actionType: 'coins_deducted',
          details: `Штраф: ${penalty.name} (-${input.coinAmount} коинов)`,
          comment: input.comment || null,
        });

        return { success: true, newBalance };
      }),
  }),

  // ============= SEGA GENESIS =============
  sega: router({
    // List all ROMs (for children) or parent's ROMs (for parents)
    listRoms: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.status === 'child') {
        // Children see all active ROMs
        return await db.getAllActiveSegaRoms();
      }
      // Parents see only their ROMs
      const parent = await db.getParentByUserId(ctx.user.id);
      if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
      return await db.getSegaRomsByParent(parent.id);
    }),

    // Upload ROM file to S3
    uploadRomFile: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded
        fileType: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        // Decode base64 to buffer
        const buffer = Buffer.from(input.fileData, 'base64');
        
        // Generate unique filename
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(7);
        const fileKey = `sega-roms/${parent.id}/${timestamp}-${randomSuffix}-${input.fileName}`;
        
        // Upload to S3
        const { url } = await storagePut(fileKey, buffer, input.fileType);
        
        return { url, key: fileKey };
      }),

    // Upload cover image to S3
    uploadCoverImage: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded
        fileType: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        // Decode base64 to buffer
        const buffer = Buffer.from(input.fileData, 'base64');
        
        // Generate unique filename
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(7);
        const fileKey = `sega-covers/${parent.id}/${timestamp}-${randomSuffix}-${input.fileName}`;
        
        // Upload to S3
        const { url } = await storagePut(fileKey, buffer, input.fileType);
        
        return { url, key: fileKey };
      }),

    // Create ROM (parents only)
    createRom: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        romUrl: z.string(),
        coverImageUrl: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        return await db.createSegaRom({
          parentId: parent.id,
          title: input.title,
          description: input.description,
          romUrl: input.romUrl,
          coverImageUrl: input.coverImageUrl,
          isActive: true,
        });
      }),

    // Update ROM (parents only)
    updateRom: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        coverImageUrl: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        const { id, ...updates } = input;
        await db.updateSegaRom(id, updates);
        return { success: true };
      }),

    // Delete ROM (parents only)
    deleteRom: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
        
        await db.deleteSegaRom(input.id);
        return { success: true };
      }),

    // Purchase game session (children only)
    purchaseSession: protectedProcedure
      .input(z.object({
        romId: z.number(),
        durationMinutes: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.status !== 'child') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only children can purchase game sessions' });
        }
        
        const child = await db.getChildByUserId(ctx.user.id);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
        
        // Calculate cost: 1 coin per 10 minutes
        const coinsCost = Math.ceil(input.durationMinutes / 10);
        
        // Check if child has enough coins
        if (child.coinBalance < coinsCost) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Not enough coins' });
        }
        
        // Deduct coins
        await db.updateChildBalance(child.id, child.coinBalance - coinsCost);
        
        // Create game session
        const session = await db.createSegaGameSession({
          childId: child.id,
          romId: input.romId,
          durationMinutes: input.durationMinutes,
          coinsCost: coinsCost,
          status: 'pending',
        });
        
        // Create transaction record
        await db.createTransaction({
          childId: child.id,
          amount: -coinsCost,
          type: 'game_reward',
          description: `SEGA game session (${input.durationMinutes} min)`,
        });
        
        return session;
      }),

    // Start game session
    startSession: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.status !== 'child') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only children can start game sessions' });
        }
        
        await db.updateSegaGameSession(input.sessionId, {
          status: 'active',
          startedAt: new Date(),
        });
        
        return { success: true };
      }),

    // End game session
    endSession: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.status !== 'child') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only children can end game sessions' });
        }
        
        await db.updateSegaGameSession(input.sessionId, {
          status: 'completed',
          endedAt: new Date(),
        });
        
        return { success: true };
      }),

    // Get child's game sessions
    getSessions: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.status !== 'child') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Only children can view game sessions' });
      }
      
      const child = await db.getChildByUserId(ctx.user.id);
      if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child profile not found' });
      
      return await db.getSegaGameSessionsByChild(child.id);
    }),

    // Get active session
    getActiveSession: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.status !== 'child') {
        return null;
      }
      
      const child = await db.getChildByUserId(ctx.user.id);
      if (!child) return null;
      
      return await db.getActiveSegaGameSession(child.id);
    }),
  }),

  notification: router({
    subscribe: protectedProcedure
      .input(z.object({
        subscription: z.object({
          endpoint: z.string(),
          keys: z.object({
            p256dh: z.string(),
            auth: z.string(),
          }),
        }),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          await db.createPushSubscription({
            userId: ctx.user.id,
            endpoint: input.subscription.endpoint,
            p256dh: input.subscription.keys.p256dh,
            auth: input.subscription.keys.auth,
          });
          return { success: true };
        } catch (error) {
          console.error('[notification.subscribe] Error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to subscribe' });
        }
      }),

    unsubscribe: protectedProcedure
      .input(z.object({
        endpoint: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          await db.deletePushSubscription(ctx.user.id, input.endpoint);
          return { success: true };
        } catch (error) {
          console.error('[notification.unsubscribe] Error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to unsubscribe' });
        }
      }),

    isSupported: publicProcedure.query(() => {
      return { supported: true };
    }),
  }),

  // ============= LOCATION TRACKING ROUTES =============
  location: router({
    // Save GPS location from child's device
    saveLocation: protectedProcedure
      .input(z.object({
        latitude: z.number(),
        longitude: z.number(),
        accuracy: z.number().optional(),
        altitude: z.number().optional(),
        speed: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Only children can save their own location
        const child = await db.getChildByUserId(ctx.user.id);
        if (!child) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only children can save location' });
        }

        const location = await db.updateChildLocation({
          childId: child.id,
          latitude: input.latitude.toString(),
          longitude: input.longitude.toString(),
          accuracy: input.accuracy,
          altitude: input.altitude ? input.altitude.toString() : undefined,
          speed: input.speed ? input.speed.toString() : undefined,
          timestamp: new Date(),
          createdAt: new Date(),
        });

        if (!location) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to save location' });
        }

        // Check for geofence violations
        const geofences = await db.getChildGeofences(child.id);
        for (const geofence of geofences) {
          const geofenceLat = typeof geofence.latitude === 'string' ? parseFloat(geofence.latitude) : geofence.latitude;
          const geofenceLon = typeof geofence.longitude === 'string' ? parseFloat(geofence.longitude) : geofence.longitude;
          
          const distance = calculateDistance(
            input.latitude,
            input.longitude,
            geofenceLat,
            geofenceLon
          );

          // If outside geofence radius
          if (distance > geofence.radiusMeters) {
            // Check if there's already an active violation
            const violations = await db.getChildGeofenceViolations(child.id, 1);
            const activeViolation = violations.find(
              v => v.geofenceId === geofence.id
            );

            if (!activeViolation) {
              const violation = await db.recordGeofenceViolation({
                childId: child.id,
                parentId: geofence.parentId,
                geofenceId: geofence.id,
                latitude: input.latitude.toString(),
                longitude: input.longitude.toString(),
                violationType: 'exit',
                distanceFromGeofence: Math.round(distance),
                createdAt: new Date(),
                notificationSent: false,
              });

              // Send notification to parent
              if (violation && !violation.notificationSent) {
                const parentUser = await db.getParentById(geofence.parentId);
                if (parentUser) {
                  await notifyOwner({
                    title: `Geofence Alert: ${child.name}`,
                    content: `${child.name} has left the ${geofence.name} zone.`,
                  });
                  await db.markViolationNotified(violation.id);
                }
              }
            }
          }
        }

        return location;
      }),

    // Get current location for parent view
    getChildLocation: protectedProcedure
      .input(z.object({
        childId: z.number(),
      }))
      .query(async ({ input, ctx }) => {
        // Only parents can view child location
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can view location' });
        }

        // Verify parent owns this child
        const child = await db.getChildById(input.childId);
        if (!child || child.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not have access to this child' });
        }

        const location = await db.getLatestChildLocation(input.childId);
        return location;
      }),

    // Get location history (daily/weekly view)
    getLocationHistory: protectedProcedure
      .input(z.object({
        childId: z.number(),
        hoursBack: z.number().default(24),
      }))
      .query(async ({ input, ctx }) => {
        // Only parents can view child location history
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can view location' });
        }

        // Verify parent owns this child
        const child = await db.getChildById(input.childId);
        if (!child || child.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not have access to this child' });
        }

        const history = await db.getChildLocationHistory(input.childId, input.hoursBack);
        return history;
      }),

    // Get geofence violations
    getViolations: protectedProcedure
      .input(z.object({
        childId: z.number(),
        hoursBack: z.number().default(24),
      }))
      .query(async ({ input, ctx }) => {
        // Only parents can view violations
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can view violations' });
        }

        // Verify parent owns this child
        const child = await db.getChildById(input.childId);
        if (!child || child.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not have access to this child' });
        }

        const violations = await db.getChildGeofenceViolations(input.childId, input.hoursBack);
        return violations;
      }),
  }),

  // ============= GEOFENCE ROUTES =============
  geofence: router({
    // Create safe zone (home, school, etc.)
    create: protectedProcedure
      .input(z.object({
        childId: z.number(),
        name: z.string().min(1),
        latitude: z.number(),
        longitude: z.number(),
        radiusMeters: z.number().min(10),
      }))
      .mutation(async ({ input, ctx }) => {
        // Only parents can create geofences
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can create geofences' });
        }

        // Verify parent owns this child
        const child = await db.getChildById(input.childId);
        if (!child || child.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not have access to this child' });
        }

        const geofence = await db.createGeofence({
          childId: input.childId,
          parentId: parent.id,
          name: input.name,
          latitude: input.latitude.toString(),
          longitude: input.longitude.toString(),
          radiusMeters: input.radiusMeters,
          isActive: true,
          createdAt: new Date(),
        });

        if (!geofence) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create geofence' });
        }

        return geofence;
      }),

    // Get all geofences for a child
    getChildGeofences: protectedProcedure
      .input(z.object({
        childId: z.number(),
      }))
      .query(async ({ input, ctx }) => {
        // Only parents can view geofences
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can view geofences' });
        }

        // Verify parent owns this child
        const child = await db.getChildById(input.childId);
        if (!child || child.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not have access to this child' });
        }

        const geofences = await db.getChildGeofences(input.childId);
        return geofences;
      }),

    // Update geofence
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        radiusMeters: z.number().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Only parents can update geofences
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can update geofences' });
        }

        const geofence = await db.getGeofenceById(input.id);
        if (!geofence || geofence.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not have access to this geofence' });
        }

        const { id, ...updates } = input;
        // Convert numbers to strings for decimal fields
        const updateData: any = {};
        if (updates.name !== undefined) updateData.name = updates.name;
        if (updates.radiusMeters !== undefined) updateData.radiusMeters = updates.radiusMeters;
        if (updates.isActive !== undefined) updateData.isActive = updates.isActive;
        if (updates.latitude !== undefined) updateData.latitude = updates.latitude.toString();
        if (updates.longitude !== undefined) updateData.longitude = updates.longitude.toString();
        const updated = await db.updateGeofence(id, updateData);

        if (!updated) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update geofence' });
        }

        return updated;
      }),

    // Delete geofence
    delete: protectedProcedure
      .input(z.object({
        id: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Only parents can delete geofences
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can delete geofences' });
        }

        const geofence = await db.getGeofenceById(input.id);
        if (!geofence || geofence.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not have access to this geofence' });
        }

        const success = await db.deleteGeofence(input.id);
        if (!success) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete geofence' });
        }

        return { success: true };
      }),
  }),
});

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in meters
}

export type AppRouter = typeof appRouter;
