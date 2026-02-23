import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Kids Reward System - Core Features", () => {
  describe("Child Management", () => {
    it("should list all children", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const children = await caller.child.list();
      expect(Array.isArray(children)).toBe(true);
    });

    it("should create a child as admin", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const child = await caller.child.create({
        name: "Test Child",
        coinBalance: 100,
      });

      expect(child).toBeDefined();
      expect(child.name).toBe("Test Child");
      expect(child.coinBalance).toBe(100);
    });
  });

  describe("Reward Management", () => {
    it("should list all rewards", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const rewards = await caller.reward.list();
      expect(Array.isArray(rewards)).toBe(true);
    });

    it("should create a reward as admin", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const reward = await caller.reward.create({
        title: "Test Reward",
        description: "A test reward",
        coinPrice: 50,
        isAvailable: true,
      });

      expect(reward).toBeDefined();
      expect(reward.title).toBe("Test Reward");
      expect(reward.coinPrice).toBe(50);
    });

    it("should not allow non-admin to create rewards", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.reward.create({
          title: "Test Reward",
          coinPrice: 50,
          isAvailable: true,
        })
      ).rejects.toThrow();
    });
  });

  describe("Task Management", () => {
    it("should list all tasks", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const tasks = await caller.task.list();
      expect(Array.isArray(tasks)).toBe(true);
    });

    it("should create a task as admin", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // First create a child
      const child = await caller.child.create({
        name: "Test Child",
        coinBalance: 100,
      });

      const task = await caller.task.create({
        title: "Test Task",
        description: "A test task",
        coinReward: 20,
        childId: child.id,
      });

      expect(task).toBeDefined();
      expect(task.title).toBe("Test Task");
      expect(task.coinReward).toBe(20);
      expect(task.status).toBe("available");
    });
  });

  describe("Settings Management", () => {
    it("should get exchange rate", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const rate = await caller.settings.getExchangeRate();
      const rateNum = typeof rate === 'string' ? parseInt(rate) : rate;
      expect(typeof rateNum).toBe("number");
      expect(rateNum).toBeGreaterThan(0);
    });

    it("should set exchange rate as admin", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.settings.set({ key: "exchangeRate", value: 15 });
      expect(result.success).toBe(true);

      const newRate = await caller.settings.getExchangeRate();
      expect(newRate).toBe("15");
    });
  });

  describe("Transaction System", () => {
    it("should allow admin to manually adjust coins", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a new child for this test
      const newChild = await caller.child.create({
        name: "Transaction Test Child",
        coinBalance: 50,
      });
      const childId = newChild.id;

      const transaction = await caller.transaction.manual({
        childId,
        amount: 25,
        description: "Test credit",
      });

      expect(transaction).toBeDefined();
      expect(transaction.newBalance).toBe(50 + 25);
      expect(transaction.success).toBe(true);
    });
  });
});
