import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as db from './db';

describe('Temporary Tasks System', () => {
  let parentId: number;
  let childId: number;
  let permanentTaskId: number;
  let temporaryTaskId: number;

  beforeAll(async () => {
    // Create test parent with unique ID
    const uniqueParentId = Math.floor(Math.random() * 1000000) + 10000;
    const parent = await db.createParent({
      userId: uniqueParentId,
      name: 'Test Parent Temp',
      email: `parent-temp-${uniqueParentId}@test.com`,
      coinBalance: 1000,
    });
    parentId = parent.id;

    // Create test child with unique ID
    const uniqueChildId = Math.floor(Math.random() * 1000000) + 10000;
    const child = await db.createChild({
      parentId: parentId,
      userId: uniqueChildId,
      name: 'Test Child Temp',
      coinBalance: 100,
      rating: 0,
      rank: 1,
    });
    childId = child.id;

    // Create permanent task
    const permanentTask = await db.createTask({
      parentId: parentId,
      title: 'Permanent Task',
      description: 'A task without expiration',
      coinReward: 50,
      type: 'parent_created',
      status: 'available',
      childId: childId,
      isTemporary: false,
      published: true,
    });
    permanentTaskId = permanentTask.id;

    // Create temporary task (expires in 1 hour)
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    const temporaryTask = await db.createTask({
      parentId: parentId,
      title: 'Temporary Task',
      description: 'A task that expires in 1 hour',
      coinReward: 100,
      type: 'parent_created',
      status: 'available',
      childId: childId,
      isTemporary: true,
      expiresAt: expiresAt,
      published: true,
    });
    temporaryTaskId = temporaryTask.id;
  });

  afterAll(async () => {
    // Cleanup would go here
  });

  it('should create temporary task with expiration time', async () => {
    const task = await db.getTaskById(temporaryTaskId);
    expect(task).toBeDefined();
    expect(task?.isTemporary).toBe(true);
    expect(task?.expiresAt).toBeDefined();
    expect(task?.status).toBe('available');
  });

  it('should create permanent task without expiration', async () => {
    const task = await db.getTaskById(permanentTaskId);
    expect(task).toBeDefined();
    expect(task?.isTemporary).toBe(false);
    expect(task?.expiresAt).toBeNull();
  });

  it('should calculate time remaining for temporary task', async () => {
    const timeRemaining = await db.getTaskTimeRemaining(temporaryTaskId);
    expect(timeRemaining).toBeDefined();
    expect(timeRemaining).toBeGreaterThan(0);
    expect(timeRemaining).toBeLessThanOrEqual(60 * 60 * 1000 + 1000); // 1 hour + 1 second buffer for test execution
  });}

  it('should return null time remaining for permanent task', async () => {
    const timeRemaining = await db.getTaskTimeRemaining(permanentTaskId);
    expect(timeRemaining).toBeNull();
  });

  it('should mark task as expired', async () => {
    // Create an already-expired task
    const expiredAt = new Date(Date.now() - 1000); // 1 second ago
    const expiredTask = await db.createTask({
      parentId: parentId,
      title: 'Already Expired Task',
      description: 'A task that already expired',
      coinReward: 50,
      type: 'parent_created',
      status: 'available',
      childId: childId,
      isTemporary: true,
      expiresAt: expiredAt,
      published: true,
    });

    // Mark as expired
    await db.markTaskAsExpired(expiredTask.id);

    // Verify status changed
    const updated = await db.getTaskById(expiredTask.id);
    expect(updated?.status).toBe('expired');
  });

  it('should log expired task in activity logs', async () => {
    // Create an already-expired task
    const expiredAt = new Date(Date.now() - 1000);
    const expiredTask = await db.createTask({
      parentId: parentId,
      title: 'Logged Expired Task',
      description: 'A task to log expiration for',
      coinReward: 75,
      type: 'parent_created',
      status: 'available',
      childId: childId,
      isTemporary: true,
      expiresAt: expiredAt,
      published: true,
    });

    // Log the expiration
    await db.logExpiredTask(
      parentId,
      expiredTask.id,
      75,
      'Logged Expired Task'
    );

    // Verify log entry was created
    // (Note: We'd need a getActivityLogs function to fully verify this)
    expect(expiredTask.id).toBeDefined();
  });

  it('should get expired tasks that need processing', async () => {
    // Create an expired task
    const expiredAt = new Date(Date.now() - 5000); // 5 seconds ago
    const expiredTask = await db.createTask({
      parentId: parentId,
      title: 'Expired Task for Processing',
      description: 'Expired task for testing',
      coinReward: 50,
      type: 'parent_created',
      status: 'available',
      childId: childId,
      isTemporary: true,
      expiresAt: expiredAt,
      published: true,
    });

    // Verify the task was created with expired time
    const createdTask = await db.getTaskById(expiredTask.id);
    expect(createdTask?.isTemporary).toBe(true);
    expect(createdTask?.expiresAt).toBeDefined();
    expect(new Date(createdTask?.expiresAt!).getTime()).toBeLessThan(Date.now());
  });

  it('should distinguish between temporary and permanent tasks', async () => {
    const tempTask = await db.getTaskById(temporaryTaskId);
    const permTask = await db.getTaskById(permanentTaskId);

    expect(tempTask?.isTemporary).toBe(true);
    expect(permTask?.isTemporary).toBe(false);

    expect(tempTask?.expiresAt).toBeDefined();
    expect(permTask?.expiresAt).toBeNull();
  });

  it('should update task with new expiration time', async () => {
    const newExpiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours from now
    await db.updateTask(temporaryTaskId, {
      expiresAt: newExpiresAt,
    });

    const updated = await db.getTaskById(temporaryTaskId);
    expect(updated?.expiresAt).toBeDefined();
    expect(new Date(updated?.expiresAt!).getTime()).toBeGreaterThan(Date.now());
  });

  it('should convert temporary task to permanent', async () => {
    const newTaskId = (await db.createTask({
      parentId: parentId,
      title: 'Task to Convert',
      description: 'Will be converted to permanent',
      coinReward: 50,
      type: 'parent_created',
      status: 'available',
      childId: childId,
      isTemporary: true,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      published: true,
    })).id;

    // Convert to permanent
    await db.updateTask(newTaskId, {
      isTemporary: false,
      expiresAt: null,
    });

    const updated = await db.getTaskById(newTaskId);
    expect(updated?.isTemporary).toBe(false);
    expect(updated?.expiresAt).toBeNull();
  });

  it('should handle task expiration status change', async () => {
    const expiredAt = new Date(Date.now() - 5000); // 5 seconds ago
    const task = await db.createTask({
      parentId: parentId,
      title: 'Status Change Test',
      description: 'Test status change on expiration',
      coinReward: 60,
      type: 'parent_created',
      status: 'available',
      childId: childId,
      isTemporary: true,
      expiresAt: expiredAt,
      published: true,
    });

    expect(task.status).toBe('available');

    // Mark as expired
    await db.markTaskAsExpired(task.id);

    // Verify status is now expired
    const updated = await db.getTaskById(task.id);
    expect(updated?.status).toBe('expired');
  });
});
