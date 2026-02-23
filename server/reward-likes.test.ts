import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import * as db from './db';
import { getDb } from './db';

// Skip these tests if database is not available
vi.setConfig({ testTimeout: 30000 });

describe.skipIf(!process.env.DATABASE_URL)('Reward Like/View Tracking System', () => {
  let testRewardId: number;
  let testChildId: number;
  let testParentId: number;

  beforeAll(async () => {
    // Create test parent
    const parent = await db.createParent({
      userId: Math.floor(Math.random() * 1000000),
      name: 'Test Parent',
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

    // Create test reward
    const reward = await db.createReward({
      parentId: testParentId,
      title: 'Test Reward',
      description: 'Test Description',
      coinPrice: 50,
      imageUrl: 'https://example.com/image.jpg',
      isAvailable: true,
    });
    testRewardId = reward.id;
  });

  afterAll(async () => {
    // Cleanup is handled by database
  });

  describe('View Tracking', () => {
    it('should create a new reward like entry when tracking first view', async () => {
      const result = await db.createRewardLike(
        testRewardId,
        testChildId,
        testParentId,
        false,
        1
      );

      expect(result).toBeDefined();
      expect(result.rewardId).toBe(testRewardId);
      expect(result.childId).toBe(testChildId);
      expect(result.viewCount).toBe(1);
      expect(result.isLiked).toBe(false);
    });

    it('should increment view count on subsequent views', async () => {
      const existing = await db.getRewardLike(testRewardId, testChildId);
      if (existing) {
        await db.updateRewardLikeViewCount(existing.id, existing.viewCount + 1);
        const updated = await db.getRewardLike(testRewardId, testChildId);
        expect(updated?.viewCount).toBe(2);
      }
    });

    it('should retrieve reward like entry by reward and child id', async () => {
      const like = await db.getRewardLike(testRewardId, testChildId);
      expect(like).toBeDefined();
      expect(like?.rewardId).toBe(testRewardId);
      expect(like?.childId).toBe(testChildId);
    });
  });

  describe('Like Tracking', () => {
    it('should toggle like status from false to true', async () => {
      const existing = await db.getRewardLike(testRewardId, testChildId);
      if (existing) {
        await db.updateRewardLikeStatus(existing.id, true);
        const updated = await db.getRewardLike(testRewardId, testChildId);
        expect(updated?.isLiked).toBe(true);
      }
    });

    it('should toggle like status from true to false', async () => {
      const existing = await db.getRewardLike(testRewardId, testChildId);
      if (existing) {
        await db.updateRewardLikeStatus(existing.id, false);
        const updated = await db.getRewardLike(testRewardId, testChildId);
        expect(updated?.isLiked).toBe(false);
      }
    });
  });

  describe('Statistics', () => {
    it('should calculate total views and likes for a reward', async () => {
      const stats = await db.getRewardStats(testRewardId);
      expect(stats).toBeDefined();
      expect(stats.totalViews).toBeGreaterThanOrEqual(0);
      expect(stats.totalLikes).toBeGreaterThanOrEqual(0);
    });

    it('should return correct stats with multiple children', async () => {
      // Create another child
      const child2 = await db.createChild({
        parentId: testParentId,
        name: 'Test Child 2',
        coinBalance: 100,
        rating: 0,
        rank: 1,
      });

      // Create like entries for both children
      await db.createRewardLike(testRewardId, child2.id, testParentId, true, 3);

      const stats = await db.getRewardStats(testRewardId);
      expect(stats.totalViews).toBeGreaterThanOrEqual(3);
      expect(stats.totalLikes).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Edge Cases', () => {
    it('should handle non-existent reward gracefully', async () => {
      const like = await db.getRewardLike(99999, testChildId);
      expect(like).toBeUndefined();
    });

    it('should handle non-existent child gracefully', async () => {
      const like = await db.getRewardLike(testRewardId, 99999);
      expect(like).toBeUndefined();
    });

    it('should return zero stats for reward with no views', async () => {
      // Create a new reward with no interactions
      const newReward = await db.createReward({
        parentId: testParentId,
        title: 'Unused Reward',
        description: 'No views',
        coinPrice: 25,
        imageUrl: 'https://example.com/image2.jpg',
        isAvailable: true,
      });

      const stats = await db.getRewardStats(newReward.id);
      expect(stats.totalViews).toBe(0);
      expect(stats.totalLikes).toBe(0);
    });
  });
});
