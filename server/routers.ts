import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { eq, desc } from "drizzle-orm";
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
  auth: router({
    me: publicProcedure.query(async opts => {
      const user = opts.ctx.user;
      if (user && user.id) {
        // If user is admin, set status to parent automatically
        if (user.role === 'admin' && user.status === 'undefined') {
          await db.updateUserStatus(user.id, 'parent');
          // Update the user object to reflect the new status
          user.status = 'parent';
        }
        
        // Only create parent profile if user is explicitly marked as parent
        // This prevents children from automatically getting parent profiles
        if (user.status === 'parent') {
          await db.getOrCreateParent(user.id, user.name || 'Parent', user.email || undefined);
        }
      }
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
      if (!parent) return [];
      return await db.getChildrenByParent(parent.id);
    }),
    
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const child = await db.getChildById(input.id);
        if (!child) return undefined;
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        const rel = await db.getParentChildRelationship(parent.id, input.id);
        if (!rel) throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        return child;
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        coinBalance: z.number().default(0),
      }))
      .mutation(async ({ input, ctx }) => {
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN', message: 'Parent profile not found' });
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
      return await db.getChildByUserId(ctx.user.id);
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
    list: publicProcedure.query(async () => {
      return await db.getRewards();
    }),

    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        coinPrice: z.number().min(1),
        imageUrl: z.string().optional(),
        customSoundUrl: z.string().optional(),
        isAvailable: z.boolean().optional().default(true),
      }))
      .mutation(async ({ input }) => {
        return await db.createReward(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        coinPrice: z.number().optional(),
        imageUrl: z.string().optional(),
        customSoundUrl: z.string().optional(),
        isAvailable: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        return await db.updateReward(id, updates);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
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

        if (child.coinBalance < reward.coinPrice) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient coins' });
        }

        const claim = await db.createRewardClaim({
          childId: child.id,
          rewardId: input.rewardId,
          coinsCost: reward.coinPrice,
          status: 'pending',
        });

        return { success: true, claimId: claim.id };
      }),

    approveClaim: adminProcedure
      .input(z.object({ claimId: z.number() }))
      .mutation(async ({ input }) => {
        const claim = await db.getRewardClaimById(input.claimId);
        if (!claim) throw new TRPCError({ code: 'NOT_FOUND' });
        if (claim.status !== 'pending') throw new TRPCError({ code: 'BAD_REQUEST', message: 'Claim is not pending' });

        const child = await db.getChildById(claim.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND' });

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

    rejectClaim: adminProcedure
      .input(z.object({ claimId: z.number() }))
      .mutation(async ({ input }) => {
        const claim = await db.getRewardClaimById(input.claimId);
        if (!claim) throw new TRPCError({ code: 'NOT_FOUND' });
        if (claim.status !== 'pending') throw new TRPCError({ code: 'BAD_REQUEST', message: 'Claim is not pending' });

        await db.updateRewardClaim(input.claimId, {
          status: 'rejected',
        });

        return { success: true };
      }),

    listPendingClaims: adminProcedure
      .query(async ({ ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent) throw new TRPCError({ code: 'FORBIDDEN' });

        const children = await db.getChildrenByParent(parent.id);
        const childIds = children.map(c => c.id);

        if (childIds.length === 0) return [];
        
        return await db.getPendingRewardClaimsByChildren(childIds);
      }),

  }),

  // ============= TASK ROUTES =============
  task: router({
    list: publicProcedure.query(async () => {
      return await db.getTasks();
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

    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        coinReward: z.number().min(1),
        childId: z.number(),
        imageUrl: z.string().optional(),
        taskLink: z.string().optional(),
        isHot: z.boolean().optional(),
        customSoundUrl: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const child = await db.getChildById(input.childId);
        if (!child) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        }
        const parent = await db.getParentByUserId(ctx.user.id);
        if (!parent || child.parentId !== parent.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        return await db.createTask({
          title: input.title,
          description: input.description,
          coinReward: input.coinReward,
          childId: input.childId,
          type: 'parent_created',
          status: 'available',
          imageUrl: input.imageUrl,
          taskLink: input.taskLink,
          isHot: input.isHot || false,
          customSoundUrl: input.customSoundUrl,
        });
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        coinReward: z.number().optional(),
        imageUrl: z.string().optional(),
        taskLink: z.string().optional(),
        isHot: z.boolean().optional(),
        customSoundUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        return await db.updateTask(id, updates);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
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

    verify: adminProcedure
      .input(z.object({
        taskId: z.number(),
        approved: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        const task = await db.getTaskById(input.taskId);
        if (!task) throw new TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
        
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
          
          await db.updateTask(input.taskId, { status: 'verified' });
          
          // Update proof status to approved
          await db.updateTaskProofStatus(input.taskId, 'approved');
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
    
    listAllUsers: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),
    
    assignRole: adminProcedure
      .input(z.object({
        userId: z.number(),
        status: z.enum(['parent', 'child']),
      }))
      .mutation(async ({ input }) => {
        await db.updateUserStatus(input.userId, input.status);
        if (input.status === 'parent') {
          const user = await db.getUserById(input.userId);
          if (user) {
            await db.getOrCreateParent(user.id, user.name || 'Parent', user.email || undefined);
          }
        }
        return { success: true };
      }),
    
    linkChildToParent: adminProcedure
      .input(z.object({
        userId: z.number(),
        parentId: z.number(),
        childName: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        const user = await db.getUserById(input.userId);
        if (!user) throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        
        const parent = await db.getParentById(input.parentId);
        if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent not found' });
        
        // Create child profile
        const child = await db.createChild({
          parentId: input.parentId,
          userId: input.userId,
          name: input.childName,
          coinBalance: 0,
          rating: 0,
          rank: 1,
        });
        
        // Link child to parent
        await db.assignChildToParent(input.parentId, child.id);
        
        return child;
      }),
    
    getAllChildren: adminProcedure.query(async () => {
      const children = await db.getChildren();
      const childrenWithUsers = await Promise.all(
        children.map(async (child: any) => {
          const user = await db.getUserById(child.userId);
          return {
            ...child,
            userName: user?.name || 'Unknown',
            userEmail: user?.email || '',
            userStatus: user?.status || 'undefined',
          };
        })
      );
      return childrenWithUsers;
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
        if (input.status === 'parent') {
          const user = await db.getUserById(input.userId);
          if (user) {
            await db.getOrCreateParent(user.id, user.name || 'Parent', user.email || undefined);
          }
        }
        return { success: true };
      }),
    
    linkChildToParentDirect: adminProcedure
      .input(z.object({
        parentId: z.number(),
        childId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const parent = await db.getParentById(input.parentId);
        if (!parent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent not found' });
        
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        
        const existing = await db.getParentChildRelationship(input.parentId, input.childId);
        if (existing) throw new TRPCError({ code: 'BAD_REQUEST', message: 'Child already linked to this parent' });
        
        return await db.assignChildToParent(input.parentId, input.childId);
      }),
    
    removeRole: adminProcedure
      .input(z.object({
        userId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const user = await db.getUserById(input.userId);
        if (!user) throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        
        if (user.status === 'parent') {
          const parent = await db.getParentByUserId(input.userId);
          if (parent) {
            const children = await db.getChildrenByParent(parent.id);
            for (const child of children) {
              await db.removeChildFromParent(parent.id, child.id);
            }
          }
        }
        
        await db.updateUserStatus(input.userId, 'undefined');
        return { success: true };
      }),
    
    reassignRole: adminProcedure
      .input(z.object({
        userId: z.number(),
        newStatus: z.enum(['parent', 'child']),
      }))
      .mutation(async ({ input }) => {
        const user = await db.getUserById(input.userId);
        if (!user) throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        
        if (user.status === 'parent' && input.newStatus === 'child') {
          const parent = await db.getParentByUserId(input.userId);
          if (parent) {
            const children = await db.getChildrenByParent(parent.id);
            for (const child of children) {
              await db.removeChildFromParent(parent.id, child.id);
            }
          }
        }
        
        await db.updateUserStatus(input.userId, input.newStatus);
        
        if (input.newStatus === 'parent') {
          await db.getOrCreateParent(input.userId, user.name || 'Parent', user.email || undefined);
        }
        
        return { success: true };
      }),
    
    reassignChild: adminProcedure
      .input(z.object({
        childId: z.number(),
        newParentId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        
        const newParent = await db.getParentById(input.newParentId);
        if (!newParent) throw new TRPCError({ code: 'NOT_FOUND', message: 'Parent not found' });
        
        const oldParent = await db.getParentById(child.parentId);
        if (oldParent) {
          await db.removeChildFromParent(oldParent.id, input.childId);
        }
        
        await db.assignChildToParent(input.newParentId, input.childId);
        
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
    
    listUsersWithFamily: adminProcedure.query(async () => {
      return await db.getUsersWithFamilyInfo();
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
    list: adminProcedure.query(async () => {
      return await db.getAllParents();
    }),
    
    create: adminProcedure
      .input(z.object({
        userId: z.number(),
        name: z.string().min(1),
        email: z.string().email().optional(),
      }))
      .mutation(async ({ input }) => {
        const user = await db.getUserById(input.userId);
        if (!user) throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        
        // Update user status to parent
        await db.updateUserStatus(input.userId, 'parent');
        
        // Create or update parent profile
        const parent = await db.getOrCreateParent(input.userId, input.name, input.email);
        
        return parent;
      }),
    
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.status !== 'parent' && ctx.user.role !== 'admin') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Only parents can access this' });
      }
      
      let parent = await db.getParentByUserId(ctx.user.id);
      if (!parent) {
        // Auto-create parent profile if it doesn't exist
        parent = await db.getOrCreateParent(ctx.user.id, ctx.user.name || 'Parent', ctx.user.email || undefined);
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
          parentId = child.parentId;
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
          parentId = child.parentId;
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
          parentId = child.parentId;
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

});

export type AppRouter = typeof appRouter;
