import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe("taskProof", () => {
  it("should submit task proof with comment", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.taskProof.submit({
      taskId: 1,
      comment: "I completed the task!",
    });

    expect(result).toHaveProperty("id");
    expect(result.taskId).toBe(1);
    expect(result.comment).toBe("I completed the task!");
  });

  it("should submit task proof with photo URL", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.taskProof.submit({
      taskId: 1,
      photoUrl: "https://example.com/photo.jpg",
      comment: "Here is my proof!",
    });

    expect(result).toHaveProperty("id");
    expect(result.taskId).toBe(1);
    expect(result.photoUrl).toBe("https://example.com/photo.jpg");
  });

  it("should get task proofs by task id", async () => {
    const ctx = createAuthContext();
    ctx.user.role = "admin";
    const caller = appRouter.createCaller(ctx);

    const result = await caller.taskProof.getByTask({ taskId: 1 });

    expect(Array.isArray(result)).toBe(true);
  });
});
