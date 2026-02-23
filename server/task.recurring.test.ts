import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { appRouter } from './routers';
import type { Context } from './_core/context';
import * as db from './db';

describe('Recurring Tasks Feature', () => {
  let testParentId: number;
  let testChildId: number;
  let testUserId: number;

  beforeAll(async () => {
    // Create test user and parent
    testUserId = Math.floor(Math.random() * 1000000) + 100000; // Use smaller integer ID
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

  it('should create a task with isRecurring=true', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    const task = await caller.task.create({
      title: 'Recurring Test Task',
      description: 'This task should auto-republish',
      coinReward: 50,
      childId: testChildId,
      isRecurring: true,
    });

    expect(task).toBeDefined();
    expect(task.title).toBe('Recurring Test Task');
    expect(task.isRecurring).toBe(true);
    expect(task.status).toBe('available');
  });

  it('should create a task with isRecurring=false by default', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    const task = await caller.task.create({
      title: 'Non-Recurring Task',
      description: 'This task should NOT auto-republish',
      coinReward: 30,
      childId: testChildId,
    });

    expect(task).toBeDefined();
    expect(task.title).toBe('Non-Recurring Task');
    expect(task.isRecurring).toBe(false);
    expect(task.status).toBe('available');
  });

  it('should store isRecurring field in database', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    // Create recurring task
    const recurringTask = await caller.task.create({
      title: 'DB Test Recurring',
      description: 'Test DB storage',
      coinReward: 40,
      childId: testChildId,
      isRecurring: true,
    });

    // Fetch from database directly
    const fetchedTask = await db.getTaskById(recurringTask.id);
    
    expect(fetchedTask).toBeDefined();
    expect(fetchedTask?.isRecurring).toBe(true);
  });

  it('should update isRecurring field via task.update', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    // Create task without recurring
    const task = await caller.task.create({
      title: 'Update Test Task',
      description: 'Will be updated to recurring',
      coinReward: 25,
      childId: testChildId,
      isRecurring: false,
    });

    expect(task.isRecurring).toBe(false);

    // Update to make it recurring
    await caller.task.update({
      id: task.id,
      isRecurring: true,
    });

    // Verify in database
    const fetchedTask = await db.getTaskById(task.id);
    expect(fetchedTask?.isRecurring).toBe(true);
  });

  it('should reset recurring task to available after approval (no duplicates)', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    // Create recurring task
    const task = await caller.task.create({
      title: 'Reset Test Recurring',
      description: 'Should reset to available',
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
      comment: 'Test proof',
    });

    // Get task count before verification
    const tasksBefore = await db.getTasksByChild(testChildId);
    const countBefore = tasksBefore.length;

    // Parent verifies (approves) the task
    await caller.task.verify({
      taskId: task.id,
      approved: true,
    });

    // Get task count after verification
    const tasksAfter = await db.getTasksByChild(testChildId);
    const countAfter = tasksAfter.length;

    // Should NOT create new task (count stays same)
    expect(countAfter).toBe(countBefore);

    // Original task should be reset to available
    const resetTask = await db.getTaskById(task.id);
    expect(resetTask?.status).toBe('available');
    expect(resetTask?.isRecurring).toBe(true);
  });

  it('should mark non-recurring task as verified after approval', async () => {
    const ctx: Context = {
      user: { id: testUserId.toString(), openId: testUserId.toString(), name: 'Test Parent', email: 'test@example.com' },
    };
    const caller = appRouter.createCaller(ctx);

    // Create non-recurring task
    const task = await caller.task.create({
      title: 'One-Time Task',
      description: 'Should be marked verified',
      coinReward: 75,
      childId: testChildId,
      isRecurring: false,
    });

    // Publish the task
    await caller.task.publish({ id: task.id, childId: testChildId });

    // Submit proof
    await caller.task.submitProof({
      taskId: task.id,
      childId: testChildId,
      comment: 'Test proof',
    });

    // Parent verifies (approves) the task
    await caller.task.verify({
      taskId: task.id,
      approved: true,
    });

    // Task should be marked as verified (not available)
    const completedTask = await db.getTaskById(task.id);
    expect(completedTask?.status).toBe('verified');
  });
});
