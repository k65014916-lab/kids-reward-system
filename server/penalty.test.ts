import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(overrides?: Partial<AuthenticatedUser>): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-parent",
    email: "parent@example.com",
    name: "Test Parent",
    loginMethod: "manus",
    role: "user",
    status: "parent",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

describe("penalty.list", () => {
  it("returns a list of penalties", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    const penalties = await caller.penalty.list();

    expect(Array.isArray(penalties)).toBe(true);
    expect(penalties.length).toBeGreaterThan(0);

    const firstPenalty = penalties[0];
    expect(firstPenalty).toHaveProperty("id");
    expect(firstPenalty).toHaveProperty("name");
    expect(firstPenalty).toHaveProperty("coinCost");
    expect(firstPenalty).toHaveProperty("emoji");
  });

  it("returns predefined penalties with correct data", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    const penalties = await caller.penalty.list();

    // Check that our seeded penalties exist
    const penaltyNames = penalties.map(p => p.name);
    expect(penaltyNames).toContain("Мат");
    expect(penaltyNames).toContain("Агрессивный ор");
    expect(penaltyNames).toContain("Пропажа с радаров");
    expect(penaltyNames).toContain("Пропуск занятия");
    expect(penaltyNames).toContain("Шум после 21");

    // Check specific penalty values
    const matPenalty = penalties.find(p => p.name === "Мат");
    expect(matPenalty?.coinCost).toBe(15);

    const orPenalty = penalties.find(p => p.name === "Агрессивный ор");
    expect(orPenalty?.coinCost).toBe(25);

    const skipPenalty = penalties.find(p => p.name === "Пропуск занятия");
    expect(skipPenalty?.coinCost).toBe(150);
  });

  it("includes variable cost penalty for furniture", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    const penalties = await caller.penalty.list();

    const furniturePenalty = penalties.find(p => p.name === "Крушить мебель");
    expect(furniturePenalty).toBeDefined();
    expect(furniturePenalty?.isVariable).toBe(true);
    expect(furniturePenalty?.coinCost).toBe(0);
  });
});

describe("penalty.applyPenalty", () => {
  it("rejects unauthenticated users", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.penalty.applyPenalty({
        penaltyId: 1,
        childId: 1,
        coinAmount: 15,
      })
    ).rejects.toThrow();
  });
});
