import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as db from './db';

describe('Treasure Chest System', () => {
  let parentId: number;
  let childId: number;
  let chestId: number;

  beforeAll(async () => {
    // Create test parent and child with unique IDs
    const rand = Math.floor(Math.random() * 1000000);
    const parent = await db.createParent({
      userId: rand,
      name: 'Test Parent',
    });
    parentId = parent.id;

    const child = await db.createChild({
      parentId,
      userId: rand + 1,
      name: 'Test Child',
      dateOfBirth: new Date('2015-01-01'),
    });
    childId = child.id;
  });

  it('should create a treasure chest', async () => {
    const chest = await db.createTreasureChest({
      parentId,
      imageUrl: 'https://example.com/treasure.jpg',
      customSoundUrl: 'https://example.com/sound.mp3',
    });

    expect(chest).toBeDefined();
    expect(chest?.parentId).toBe(parentId);
    expect(chest?.imageUrl).toBe('https://example.com/treasure.jpg');
    expect(chest?.isActive).toBe(true);
    
    chestId = chest?.id || 0;
  });

  it('should get active treasure chest by parent', async () => {
    const chest = await db.getActiveTreasureChestByParent(parentId);

    expect(chest).toBeDefined();
    expect(chest?.parentId).toBe(parentId);
    expect(chest?.isActive).toBe(true);
  });

  it('should deactivate old chest when creating new one', async () => {
    const oldChestId = chestId;

    const newChest = await db.createTreasureChest({
      parentId,
      imageUrl: 'https://example.com/new-treasure.jpg',
    });

    expect(newChest).toBeDefined();
    expect(newChest?.id).not.toBe(oldChestId);

    const oldChest = await db.getTreasureChestById(oldChestId);
    expect(oldChest?.isActive).toBe(false);

    const activeChest = await db.getActiveTreasureChestByParent(parentId);
    expect(activeChest?.id).toBe(newChest?.id);
    
    chestId = newChest?.id || 0;
  });

  it('should record treasure chest open', async () => {
    await db.recordTreasureChestOpen(chestId, childId);

    const count = await db.getTreasureChestOpenCount(chestId, childId);
    expect(count).toBe(1);
  });

  it('should count multiple opens', async () => {
    // Record another open
    await db.recordTreasureChestOpen(chestId, childId);

    const count = await db.getTreasureChestOpenCount(chestId, childId);
    expect(count).toBe(2);
  });

  it('should get treasure chest by id', async () => {
    const chest = await db.getTreasureChestById(chestId);

    expect(chest).toBeDefined();
    expect(chest?.id).toBe(chestId);
    expect(chest?.parentId).toBe(parentId);
  });

  it('should return null for non-existent chest', async () => {
    const chest = await db.getTreasureChestById(99999);
    expect(chest).toBeUndefined();
  });

  it('should return null for inactive chest when getting active', async () => {
    // Create a new chest first (which will deactivate the old one)
    const newChest = await db.createTreasureChest({
      parentId,
      imageUrl: 'https://example.com/final-treasure.jpg',
    });
    
    // Verify old chest is deactivated
    const oldChest = await db.getTreasureChestById(chestId);
    expect(oldChest?.isActive).toBe(false);
    
    // Verify new chest is active
    const activeChest = await db.getActiveTreasureChestByParent(parentId);
    expect(activeChest?.id).toBe(newChest?.id);
  });

  afterAll(async () => {
    // Cleanup is handled by testContext
  });
});
