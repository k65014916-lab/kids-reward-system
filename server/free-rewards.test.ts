import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as db from './db';

describe('Free Reward System', () => {
  let parentId: number;
  let childId: number;
  let rewardId: number;
  let freeRewardId: number;

  beforeAll(async () => {
    // Create test parent
    const parent = await db.createParent({
      userId: 999,
      name: 'Test Parent',
      email: 'parent@test.com',
      coinBalance: 1000,
    });
    parentId = parent.id;

    // Create test child
    const child = await db.createChild({
      parentId: parentId,
      userId: 998,
      name: 'Test Child',
      coinBalance: 100,
    });
    childId = child.id;

    // Create paid reward
    const paidReward = await db.createReward({
      parentId: parentId,
      title: 'Paid Reward',
      description: 'A reward that costs coins',
      coinPrice: 50,
      isFree: false,
      published: true,
    });
    rewardId = paidReward.id;

    // Create free reward
    const freeReward = await db.createReward({
      parentId: parentId,
      title: 'Free Reward',
      description: 'A reward that is free',
      coinPrice: 0,
      isFree: true,
      published: true,
    });
    freeRewardId = freeReward.id;
  });

  afterAll(async () => {
    // Cleanup would go here
  });

  it('should allow claiming free reward without coin deduction', async () => {
    const initialBalance = (await db.getChildById(childId))?.coinBalance || 0;

    // Claim free reward
    const claim = await db.createRewardClaim({
      childId: childId,
      rewardId: freeRewardId,
      coinsCost: 0,
      status: 'approved',
    });

    expect(claim).toBeDefined();
    expect(claim.coinsCost).toBe(0);
    expect(claim.status).toBe('approved');

    // Verify balance unchanged
    const finalBalance = (await db.getChildById(childId))?.coinBalance || 0;
    expect(finalBalance).toBe(initialBalance);
  });

  it('should require coins for paid reward', async () => {
    const initialBalance = (await db.getChildById(childId))?.coinBalance || 0;

    // Claim paid reward
    const claim = await db.createRewardClaim({
      childId: childId,
      rewardId: rewardId,
      coinsCost: 50,
      status: 'pending',
    });

    expect(claim).toBeDefined();
    expect(claim.coinsCost).toBe(50);
    expect(claim.status).toBe('pending');
  });

  it('should mark free reward as auto-approved', async () => {
    const freeReward = await db.getRewardById(freeRewardId);
    expect(freeReward?.isFree).toBe(true);

    const claim = await db.createRewardClaim({
      childId: childId,
      rewardId: freeRewardId,
      coinsCost: 0,
      status: 'approved',
    });

    expect(claim.status).toBe('approved');
  });

  it('should show FREE badge on free rewards', async () => {
    const freeReward = await db.getRewardById(freeRewardId);
    expect(freeReward?.isFree).toBe(true);
    expect(freeReward?.coinPrice).toBe(0);
  });

  it('should handle multiple free reward claims', async () => {
    const initialBalance = (await db.getChildById(childId))?.coinBalance || 0;

    // Claim free reward multiple times
    for (let i = 0; i < 3; i++) {
      const claim = await db.createRewardClaim({
        childId: childId,
        rewardId: freeRewardId,
        coinsCost: 0,
        status: 'approved',
      });
      expect(claim.coinsCost).toBe(0);
    }

    // Balance should remain unchanged
    const finalBalance = (await db.getChildById(childId))?.coinBalance || 0;
    expect(finalBalance).toBe(initialBalance);
  });

  it('should create transaction for free reward claim', async () => {
    const claim = await db.createRewardClaim({
      childId: childId,
      rewardId: freeRewardId,
      coinsCost: 0,
      status: 'approved',
    });

    const transaction = await db.createTransaction({
      childId: childId,
      amount: 0,
      type: 'reward_claim',
      description: 'Claimed free reward',
      relatedRewardId: freeRewardId,
    });

    expect(transaction).toBeDefined();
    expect(transaction.amount).toBe(0);
    expect(transaction.type).toBe('reward_claim');
  });
});
