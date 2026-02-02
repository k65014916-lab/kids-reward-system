import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

// Mock the db module
vi.mock("./db", () => ({
  getSetting: vi.fn(),
  setSetting: vi.fn(),
  getChildById: vi.fn(),
  updateChildBalance: vi.fn(),
  createTransaction: vi.fn(),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("game.getStats", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns default values when no stats exist", async () => {
    vi.mocked(db.getSetting).mockResolvedValue(null);
    
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.game.getStats();
    
    expect(result).toEqual({
      highScore: 0,
      totalGamesPlayed: 0,
    });
  });

  it("returns existing stats from database", async () => {
    vi.mocked(db.getSetting).mockImplementation(async (key: string) => {
      if (key === "game_high_score") return "1500";
      if (key === "game_total_played") return "10";
      return null;
    });
    
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.game.getStats();
    
    expect(result).toEqual({
      highScore: 1500,
      totalGamesPlayed: 10,
    });
  });
});

describe("game.updateHighScore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates high score when new score is higher", async () => {
    vi.mocked(db.getSetting).mockImplementation(async (key: string) => {
      if (key === "game_high_score") return "500";
      if (key === "game_total_played") return "5";
      return null;
    });
    vi.mocked(db.setSetting).mockResolvedValue(undefined);
    
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.game.updateHighScore({ score: 1000 });
    
    expect(result.success).toBe(true);
    expect(result.newHighScore).toBe(true);
    expect(db.setSetting).toHaveBeenCalledWith("game_high_score", "1000");
  });

  it("does not update high score when new score is lower", async () => {
    vi.mocked(db.getSetting).mockImplementation(async (key: string) => {
      if (key === "game_high_score") return "1000";
      if (key === "game_total_played") return "5";
      return null;
    });
    vi.mocked(db.setSetting).mockResolvedValue(undefined);
    
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.game.updateHighScore({ score: 500 });
    
    expect(result.success).toBe(true);
    expect(result.newHighScore).toBe(false);
  });

  it("increments total games played", async () => {
    vi.mocked(db.getSetting).mockImplementation(async (key: string) => {
      if (key === "game_high_score") return "0";
      if (key === "game_total_played") return "5";
      return null;
    });
    vi.mocked(db.setSetting).mockResolvedValue(undefined);
    
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    await caller.game.updateHighScore({ score: 100 });
    
    expect(db.setSetting).toHaveBeenCalledWith("game_total_played", "6");
  });
});

describe("game.earnCoins", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("adds coins to child balance and creates transaction", async () => {
    vi.mocked(db.getChildById).mockResolvedValue({
      id: 1,
      name: "Test Child",
      coinBalance: 100,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(db.updateChildBalance).mockResolvedValue(undefined);
    vi.mocked(db.createTransaction).mockResolvedValue({
      id: 1,
      childId: 1,
      amount: 5,
      type: "game_reward",
      description: "Galaxy Shooter - Score: 2500",
      relatedTaskId: null,
      relatedRewardId: null,
      createdAt: new Date(),
    });
    
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.game.earnCoins({
      childId: 1,
      score: 2500,
      coinsEarned: 5,
    });
    
    expect(result.success).toBe(true);
    expect(result.coinsAdded).toBe(5);
    expect(db.updateChildBalance).toHaveBeenCalledWith(1, 105);
    expect(db.createTransaction).toHaveBeenCalledWith({
      childId: 1,
      amount: 5,
      type: "game_reward",
      description: "Galaxy Shooter - Score: 2500",
    });
  });

  it("returns success with 0 coins when no coins earned", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.game.earnCoins({
      childId: 1,
      score: 100,
      coinsEarned: 0,
    });
    
    expect(result.success).toBe(true);
    expect(result.coinsAdded).toBe(0);
    expect(db.getChildById).not.toHaveBeenCalled();
  });

  it("throws error when child not found", async () => {
    vi.mocked(db.getChildById).mockResolvedValue(undefined);
    
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    await expect(
      caller.game.earnCoins({
        childId: 999,
        score: 500,
        coinsEarned: 1,
      })
    ).rejects.toThrow("Child not found");
  });
});
