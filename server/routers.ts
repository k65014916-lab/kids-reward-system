import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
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
    me: publicProcedure.query(opts => opts.ctx.user),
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
    list: publicProcedure.query(async () => {
      return await db.getChildren();
    }),
    
    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getChildById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        coinBalance: z.number().default(0),
      }))
      .mutation(async ({ input }) => {
        return await db.createChild(input);
      }),
  }),

  // ============= FILE UPLOAD ROUTES =============
  upload: router({
    rewardImage: adminProcedure
      .input(z.object({
        filename: z.string(),
        base64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        try {
          const buffer = Buffer.from(input.base64, 'base64');
          if (buffer.length > 5 * 1024 * 1024) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: 'File too large (max 5MB)' });
          }

          const timestamp = Date.now();
          const random = Math.random().toString(36).substring(7);
          const fileKey = `rewards/${timestamp}-${random}-${input.filename}`;

          const { url } = await storagePut(fileKey, buffer, input.mimeType);
          return { url, success: true };
        } catch (error) {
          console.error('Upload error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to upload image' });
        }
      }),
    
    taskProof: protectedProcedure
      .input(z.object({
        filename: z.string(),
        base64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        try {
          const buffer = Buffer.from(input.base64, 'base64');
          if (buffer.length > 5 * 1024 * 1024) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: 'File too large (max 5MB)' });
          }

          const timestamp = Date.now();
          const random = Math.random().toString(36).substring(7);
          const fileKey = `task-proofs/${timestamp}-${random}-${input.filename}`;

          const { url } = await storagePut(fileKey, buffer, input.mimeType);
          return { url, success: true };
        } catch (error) {
          console.error('Upload error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to upload proof' });
        }
      }),
  }),

  // ============= REWARD ROUTES =============
  reward: router({
    list: publicProcedure.query(async () => {
      return await db.getRewards();
    }),
    
    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getRewardById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        coinPrice: z.number().min(1),
        imageUrl: z.string().optional(),
        isAvailable: z.boolean().default(true),
      }))
      .mutation(async ({ input }) => {
        return await db.createReward(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        coinPrice: z.number().min(1).optional(),
        imageUrl: z.string().optional(),
        isAvailable: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateReward(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteReward(input.id);
        return { success: true };
      }),
    
    claim: publicProcedure
      .input(z.object({
        childId: z.number(),
        rewardId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const child = await db.getChildById(input.childId);
        const reward = await db.getRewardById(input.rewardId);
        
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        if (!reward) throw new TRPCError({ code: 'NOT_FOUND', message: 'Reward not found' });
        if (!reward.isAvailable) throw new TRPCError({ code: 'BAD_REQUEST', message: 'Reward not available' });
        if (child.coinBalance < reward.coinPrice) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient coins' });
        }
        
        // Deduct coins
        const newBalance = child.coinBalance - reward.coinPrice;
        await db.updateChildBalance(input.childId, newBalance);
        
        // Create transaction
        await db.createTransaction({
          childId: input.childId,
          amount: -reward.coinPrice,
          type: 'reward_claim',
          description: `Claimed reward: ${reward.title}`,
          relatedRewardId: input.rewardId,
        });
        
        // Create reward claim
        const claim = await db.createRewardClaim({
          childId: input.childId,
          rewardId: input.rewardId,
          coinsCost: reward.coinPrice,
          status: 'pending',
        });
        
        // Notify parent
        await notifyOwner({
          title: '🎁 Reward Claimed',
          content: `${child.name} has claimed "${reward.title}" for ${reward.coinPrice} coins!`,
        });
        
        return claim;
      }),
  }),

  // ============= TASK ROUTES =============
  task: router({
    list: publicProcedure.query(async () => {
      return await db.getTasks();
    }),
    
    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getTaskById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        coinReward: z.number().min(1),
        type: z.enum(['mandatory', 'parent_created']),
        deadline: z.date().optional(),
        imageUrl: z.string().optional(),
        taskLink: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createTask({
          ...input,
          status: 'available',
        });
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        coinReward: z.number().min(1).optional(),
        type: z.enum(['mandatory', 'parent_created']).optional(),
        deadline: z.date().optional(),
        status: z.enum(['available', 'selected', 'completed', 'verified', 'failed']).optional(),
        imageUrl: z.string().optional(),
        taskLink: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTask(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTask(input.id);
        return { success: true };
      }),
    
    select: publicProcedure
      .input(z.object({
        taskId: z.number(),
        childId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const task = await db.getTaskById(input.taskId);
        if (!task) throw new TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
        if (task.status !== 'available') {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Task not available' });
        }
        
        await db.updateTask(input.taskId, {
          status: 'selected',
          childId: input.childId,
        });
        
        return { success: true };
      }),
    
    complete: publicProcedure
      .input(z.object({
        taskId: z.number(),
        childId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const task = await db.getTaskById(input.taskId);
        const child = await db.getChildById(input.childId);
        
        if (!task) throw new TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        if (task.status !== 'selected') {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Task must be selected first' });
        }
        
        await db.updateTask(input.taskId, {
          status: 'completed',
          completedAt: new Date(),
        });
        
        // Notify parent
        await notifyOwner({
          title: '✅ Task Completed',
          content: `${child.name} has completed task "${task.title}" and is waiting for verification!`,
        });
        
        return { success: true };
      }),
    
    listPendingProofs: adminProcedure.query(async () => {
      return await db.getTasksWithPendingProofs();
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
        
        return { success: true };
      }),
  }),

  // ============= TRANSACTION ROUTES =============
  transaction: router({
    listByChild: publicProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTransactionsByChild(input.childId);
      }),
    
    listAll: adminProcedure.query(async () => {
      return await db.getAllTransactions();
    }),
    
    manual: adminProcedure
      .input(z.object({
        childId: z.number(),
        amount: z.number(),
        description: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        
        const newBalance = child.coinBalance + input.amount;
        if (newBalance < 0) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient balance' });
        }
        
        await db.updateChildBalance(input.childId, newBalance);
        
        const type = input.amount > 0 ? 'manual_credit' : 
                     input.amount < 0 ? 'manual_debit' : 'penalty';
        
        return await db.createTransaction({
          childId: input.childId,
          amount: input.amount,
          type,
          description: input.description,
        });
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
        
        // Increment games played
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

  // ============= TASK PROOF ROUTES =============
  taskProof: router({
    submit: protectedProcedure
      .input(z.object({
        taskId: z.number(),
        photoUrl: z.string().optional(),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const child = await db.getChildById(1);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND', message: 'Child not found' });
        
        const proof = await db.createTaskProof({
          taskId: input.taskId,
          childId: child.id,
          photoUrl: input.photoUrl,
          comment: input.comment,
          status: 'submitted',
        });
        
        await notifyOwner({
          title: 'Task Completion Proof Submitted',
          content: `${child.name} submitted proof for a task. Review in COMMAND CENTER > VERIFY.`,
        });
        
        return proof;
      }),
    
    getByTask: adminProcedure
      .input(z.object({ taskId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTaskProofsByTask(input.taskId);
      }),
    
    getByChild: publicProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTaskProofsByChild(input.childId);
      }),
    
    approve: adminProcedure
      .input(z.object({
        proofId: z.number(),
        parentComment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const proof = await db.getTaskProof(input.proofId);
        if (!proof) throw new TRPCError({ code: 'NOT_FOUND', message: 'Proof not found' });
        
        await db.updateTaskProof(input.proofId, {
          status: 'approved',
          parentComment: input.parentComment,
          reviewedAt: new Date(),
        });
        
        const task = await db.getTaskById(proof.taskId);
        if (task) {
          await db.updateTask(task.id, { status: 'verified' });
          
          const child = await db.getChildById(proof.childId);
          if (child) {
            const newBalance = child.coinBalance + task.coinReward;
            await db.updateChild(child.id, { coinBalance: newBalance });
            
            await db.createTransaction({
              childId: child.id,
              amount: task.coinReward,
              type: 'task_completion',
              description: `Completed task: ${task.title}`,
              relatedTaskId: task.id,
            });
          }
        }
        
        return { success: true };
      }),
    
    reject: adminProcedure
      .input(z.object({
        proofId: z.number(),
        parentComment: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updateTaskProof(input.proofId, {
          status: 'rejected',
          parentComment: input.parentComment,
          reviewedAt: new Date(),
        });
        
        return { success: true };
      }),
  }),

  // ============= SETTINGS ROUTES =============
  settings: router({
    get: publicProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return await db.getSetting(input.key);
      }),
    
    getAll: publicProcedure.query(async () => {
      return await db.getAllSettings();
    }),
    
    set: adminProcedure
      .input(z.object({
        key: z.string(),
        value: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.setSetting(input.key, input.value);
        return { success: true };
      }),
    
    getExchangeRate: publicProcedure.query(async () => {
      const rate = await db.getSetting('exchange_rate');
      return rate ? parseFloat(rate) : 10; // Default: 1 euro = 10 coins
    }),
    
    setExchangeRate: adminProcedure
      .input(z.object({ rate: z.number().min(1) }))
      .mutation(async ({ input }) => {
        await db.setSetting('exchange_rate', input.rate.toString());
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
