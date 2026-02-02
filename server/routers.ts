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
        return await db.createChild({
          name: input.name,
          coinBalance: input.coinBalance,
          rating: 0,
          rank: 1,
        });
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

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteChild(input.id);
      }),

    getProfile: publicProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
      return await db.getChildById(ctx.user.id);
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
        coinCost: z.number().min(1),
      }))
      .mutation(async ({ input }) => {
        return await db.createReward(input);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteReward(input.id);
      }),

    purchase: publicProcedure
      .input(z.object({ rewardId: z.number(), childId: z.number() }))
      .mutation(async ({ input }) => {
        const reward = await db.getRewardById(input.rewardId);
        if (!reward) throw new TRPCError({ code: 'NOT_FOUND' });

        const child = await db.getChildById(input.childId);
        if (!child) throw new TRPCError({ code: 'NOT_FOUND' });

        if (child.coinBalance < reward.coinCost) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient coins' });
        }

        const newBalance = child.coinBalance - reward.coinCost;
        await db.updateChildBalance(input.childId, newBalance);

        await db.createTransaction({
          childId: input.childId,
          amount: -reward.coinCost,
          type: 'reward_purchase',
          description: `Purchased reward: ${reward.title}`,
          relatedRewardId: input.rewardId,
        });

        return { success: true, newBalance };
      }),
  }),

  // ============= TASK ROUTES =============
  task: router({
    list: publicProcedure.query(async () => {
      return await db.getTasks();
    }),

    listByChild: publicProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input }) => {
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
      }))
      .mutation(async ({ input }) => {
        return await db.createTask({
          title: input.title,
          description: input.description,
          coinReward: input.coinReward,
          childId: input.childId,
          status: 'available',
          imageUrl: input.imageUrl,
          taskLink: input.taskLink,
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

    submitProof: publicProcedure
      .input(z.object({
        taskId: z.number(),
        childId: z.number(),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const task = await db.getTaskById(input.taskId);
        if (!task) throw new TRPCError({ code: 'NOT_FOUND' });

        return await db.createTaskProof({
          taskId: input.taskId,
          childId: input.childId,
          comment: input.comment || '',
          status: 'submitted',
        });
      }),

    listPendingProofs: publicProcedure.query(async () => {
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

  // ============= TRANSACTION ROUTES =============
  transaction: router({
    listByChild: publicProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTransactionsByChild(input.childId);
      }),
    getByChild: publicProcedure
      .input(z.object({ childId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTransactionsByChild(input.childId);
      }),

    listAll: publicProcedure.query(async () => {
      return await db.getAllTransactions();
    }),
  }),


});

export type AppRouter = typeof appRouter;
