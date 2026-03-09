import { describe, it, expect, beforeAll } from "vitest";
import * as authLocal from "./auth-local";
import { sdk } from "./_core/sdk";
import * as db from "./db";
import { users } from "../drizzle/schema";
import { getDb } from "./db";
import { eq } from "drizzle-orm";

describe("Session Persistence", () => {
  const testUsername = "session_test_" + Date.now();
  const testPassword = "TestPassword123!";
  const testEmail = "session_test_" + Date.now() + "@example.com";
  let testUserId: number;

  beforeAll(async () => {
    // Create a test user
    const result = await authLocal.createLocalUser(
      testUsername,
      testEmail,
      testPassword,
      "Session Test User",
      "parent"
    );
    testUserId = Number(result[0].insertId);
  });

  it("should create a session token from userId", async () => {
    // Create a session token with userId
    const sessionData = { userId: testUserId };
    const sessionToken = Buffer.from(JSON.stringify(sessionData)).toString(
      "base64"
    );

    expect(sessionToken).toBeDefined();
    expect(sessionToken.length).toBeGreaterThan(0);

    // Verify we can decode it
    const decoded = Buffer.from(sessionToken, "base64").toString("utf-8");
    const parsed = JSON.parse(decoded);
    expect(parsed.userId).toBe(testUserId);
  });

  it("should verify local session token and retrieve user", async () => {
    // Create a session token
    const sessionData = { userId: testUserId };
    const sessionToken = Buffer.from(JSON.stringify(sessionData)).toString(
      "base64"
    );

    // Simulate a request with the session cookie
    const mockReq = {
      headers: {
        cookie: `app_session_id=${sessionToken}`,
      },
    } as any;

    // Authenticate the request
    const user = await sdk.authenticateRequest(mockReq);

    expect(user).toBeDefined();
    expect(user.id).toBe(testUserId);
    expect(user.username).toBe(testUsername);
    expect(user.email).toBe(testEmail);
  });

  it("should reject invalid session token", async () => {
    // Create an invalid session token
    const invalidToken = Buffer.from(
      JSON.stringify({ userId: 99999 })
    ).toString("base64");

    const mockReq = {
      headers: {
        cookie: `app_session_id=${invalidToken}`,
      },
    } as any;

    // Try to authenticate - should fail because user doesn't exist
    try {
      await sdk.authenticateRequest(mockReq);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("User not found");
    }
  });

  it("should reject missing session cookie", async () => {
    const mockReq = {
      headers: {
        cookie: undefined,
      },
    } as any;

    try {
      await sdk.authenticateRequest(mockReq);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Invalid session cookie");
    }
  });

  it("should handle malformed session token gracefully", async () => {
    // Create a malformed token that's not valid base64 JSON
    const malformedToken = "not_valid_base64_json";

    const mockReq = {
      headers: {
        cookie: `app_session_id=${malformedToken}`,
      },
    } as any;

    // Should try OAuth fallback and fail
    try {
      await sdk.authenticateRequest(mockReq);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Invalid session cookie");
    }
  });

  it("should update lastSignedIn timestamp on session verification", async () => {
    // Get user before session verification
    const userBefore = await db.getUserById(testUserId);
    const lastSignedInBefore = userBefore?.lastSignedIn;

    // Wait a bit to ensure timestamp changes
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Create a session token
    const sessionData = { userId: testUserId };
    const sessionToken = Buffer.from(JSON.stringify(sessionData)).toString(
      "base64"
    );

    const mockReq = {
      headers: {
        cookie: `app_session_id=${sessionToken}`,
      },
    } as any;

    // Authenticate the request
    await sdk.authenticateRequest(mockReq);

    // Get user after session verification
    const userAfter = await db.getUserById(testUserId);
    const lastSignedInAfter = userAfter?.lastSignedIn;

    // lastSignedIn should be updated
    expect(lastSignedInAfter).toBeDefined();
    if (lastSignedInBefore) {
      expect(
        new Date(lastSignedInAfter!).getTime()
      ).toBeGreaterThanOrEqual(
        new Date(lastSignedInBefore).getTime()
      );
    }
  });
});
