import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { appRouter } from './routers';
import type { Context } from './_core/context';
import * as db from './db';

describe('Recurring Tasks Completion Counter', () => {
  let testParentId: number;
  let testChildId: number;
  let testUserId: number;

  beforeAll(async () => {
    // Create test user and parent
    testUserId = Math.floor(Math.random() * 1000000) + 100000;
    const parent = await db.createParent({
      userId: testUserId,
      name: 'Test Parent',
      email: 'test@example.com',
    });
    testParentId = parent.id;

    // Create test child
    const child = await db.createChild({
      parentId: testParentId,
      name: 'Test Child',
      avatarUrl: null,
    });
    testChildId = child.id;
  });

  afterAll(async () => {
    // Cleanup: tests will clean up automatically via database isolation
  });

  it('should initialize completionCount to 0 for new recurring tasks', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    const task = await caller.task.create({
      title: 'New Recurring Task',
      description: 'Should start with count 0',
      coinReward: 50,
      childId: testChildId,
      isRecurring: true,
    });

    expect(task.completionCount).toBe(0);
  });

  it('should increment completionCount when recurring task is approved', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    // Create recurring task
    const task = await caller.task.create({
      title: 'Counter Test Task',
      description: 'Test counter increment',
      coinReward: 100,
      childId: testChildId,
      isRecurring: true,
    });

    // Publish the task
    await caller.task.publish({ id: task.id, childId: testChildId });

    // Submit proof
    await caller.task.submitProof({
      taskId: task.id,
      childId: testChildId,
      comment: 'First completion',
    });

    // Verify initial count is 0
    const taskBefore = await db.getTaskById(task.id);
    expect(taskBefore?.completionCount).toBe(0);

    // Parent approves the task
    await caller.task.verify({
      taskId: task.id,
      approved: true,
    });

    // Check that counter incremented to 1
    const taskAfter = await db.getTaskById(task.id);
    expect(taskAfter?.completionCount).toBe(1);
    expect(taskAfter?.status).toBe('available'); // Should be reset to available
  });

  it('should increment completionCount multiple times', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    // Create recurring task
    const task = await caller.task.create({
      title: 'Multiple Completions Task',
      description: 'Test multiple increments',
      coinReward: 75,
      childId: testChildId,
      isRecurring: true,
    });

    // Publish the task
    await caller.task.publish({ id: task.id, childId: testChildId });

    // Complete and verify 3 times
    for (let i = 1; i <= 3; i++) {
      // Submit proof
      await caller.task.submitProof({
        taskId: task.id,
        childId: testChildId,
        comment: `Completion ${i}`,
      });

      // Parent approves
      await caller.task.verify({
        taskId: task.id,
        approved: true,
      });

      // Check counter
      const taskAfter = await db.getTaskById(task.id);
      expect(taskAfter?.completionCount).toBe(i);
      expect(taskAfter?.status).toBe('available');
    }
  });

  it('should NOT increment completionCount for non-recurring tasks', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    // Create non-recurring task
    const task = await caller.task.create({
      title: 'One-Time Task',
      description: 'Should not increment counter',
      coinReward: 60,
      childId: testChildId,
      isRecurring: false,
    });

    // Publish the task
    await caller.task.publish({ id: task.id, childId: testChildId });

    // Submit proof
    await caller.task.submitProof({
      taskId: task.id,
      childId: testChildId,
      comment: 'One-time completion',
    });

    // Parent approves
    await caller.task.verify({
      taskId: task.id,
      approved: true,
    });

    // Check that counter stays at 0 and status is verified
    const taskAfter = await db.getTaskById(task.id);
    expect(taskAfter?.completionCount).toBe(0);
    expect(taskAfter?.status).toBe('verified');
  });

  it('should NOT increment completionCount when task is rejected', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    // Create recurring task
    const task = await caller.task.create({
      title: 'Rejection Test Task',
      description: 'Counter should not increment on rejection',
      coinReward: 80,
      childId: testChildId,
      isRecurring: true,
    });

    // Publish the task
    await caller.task.publish({ id: task.id, childId: testChildId });

    // Submit proof
    await caller.task.submitProof({
      taskId: task.id,
      childId: testChildId,
      comment: 'Will be rejected',
    });

    // Parent rejects the task
    await caller.task.verify({
      taskId: task.id,
      approved: false,
    });

    // Check that counter stays at 0 and status is available
    const taskAfter = await db.getTaskById(task.id);
    expect(taskAfter?.completionCount).toBe(0);
    expect(taskAfter?.status).toBe('available');
  });
});
