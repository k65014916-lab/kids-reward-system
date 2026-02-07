import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as db from './db';

describe('Verified Tasks Feature', () => {
  let testParentId: number;
  let testChildId: number;
  let testTaskId: number;

  beforeAll(async () => {
    // Create test parent
    const parent = await db.createParent({
      userId: 999,
      name: 'Test Parent',
      coinBalance: 1000,
    });
    testParentId = parent.id;

    // Create test child
    const child = await db.createChild({
      parentId: testParentId,
      name: 'Test Child',
      coinBalance: 100,
      rating: 0,
      rank: 1,
    });
    testChildId = child.id;

    // Assign child to parent
    await db.assignChildToParent(testParentId, testChildId);

    // Create test task
    const task = await db.createTask({
      parentId: testParentId,
      title: 'Test Task for Verification',
      description: 'A task to test verified tasks feature',
      coinReward: 50,
      childId: testChildId,
      type: 'parent_created',
      status: 'available',
      published: true,
    });
    testTaskId = task.id;
  });

  afterAll(async () => {
    // Cleanup is optional in test environment
  });

  it('should fetch verified tasks for a parent', async () => {
    // First, mark the task as verified
    await db.updateTask(testTaskId, { status: 'verified' });

    // Fetch verified tasks by parent ID
    const tasks = await db.getTasksByParentId(testParentId);
    const verifiedTasks = tasks.filter(t => t.status === 'verified');

    expect(verifiedTasks).toHaveLength(1);
    expect(verifiedTasks[0].id).toBe(testTaskId);
    expect(verifiedTasks[0].title).toBe('Test Task for Verification');
    expect(verifiedTasks[0].status).toBe('verified');
  });

  it('should not include non-verified tasks in verified list', async () => {
    // Create another task that is not verified
    const task2 = await db.createTask({
      parentId: testParentId,
      title: 'Unverified Task',
      description: 'This task is not verified',
      coinReward: 30,
      childId: testChildId,
      type: 'parent_created',
      status: 'available',
      published: true,
    });

    // Fetch verified tasks
    const tasks = await db.getTasksByParentId(testParentId);
    const verifiedTasks = tasks.filter(t => t.status === 'verified');

    // Should only have the first verified task
    expect(verifiedTasks).toHaveLength(1);
    expect(verifiedTasks[0].id).toBe(testTaskId);

    // Cleanup
    await db.deleteTask(task2.id);
  });

  it('should display verified task information correctly', async () => {
    const tasks = await db.getTasksByParentId(testParentId);
    const verifiedTask = tasks.find(t => t.status === 'verified');

    expect(verifiedTask).toBeDefined();
    expect(verifiedTask?.title).toBe('Test Task for Verification');
    expect(verifiedTask?.description).toBe('A task to test verified tasks feature');
    expect(verifiedTask?.coinReward).toBe(50);
    expect(verifiedTask?.childId).toBe(testChildId);
    expect(verifiedTask?.status).toBe('verified');
  });
});
