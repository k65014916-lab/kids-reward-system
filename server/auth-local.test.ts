import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as authLocal from "./auth-local";
import * as db from "./db";
import { users } from "../drizzle/schema";
import { getDb } from "./db";
import { eq } from "drizzle-orm";

describe("Local Authentication", () => {
  const testPassword = "TestPassword123!";

  beforeAll(async () => {
    // No cleanup needed - each test uses unique username
  });

  afterAll(async () => {
    // No cleanup needed - tests use unique usernames
  });

  it("should hash passwords correctly", async () => {
    const password = "MyPassword123!";
    const hash = await authLocal.hashPassword(password);

    expect(hash).toBeDefined();
    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(50); // bcrypt hashes are typically 60 chars
  });

  it("should verify correct passwords", async () => {
    const password = "MyPassword123!";
    const hash = await authLocal.hashPassword(password);

    const isValid = await authLocal.verifyPassword(password, hash);
    expect(isValid).toBe(true);
  });

  it("should reject incorrect passwords", async () => {
    const password = "MyPassword123!";
    const hash = await authLocal.hashPassword(password);

    const isValid = await authLocal.verifyPassword("WrongPassword", hash);
    expect(isValid).toBe(false);
  });

  it("should create a local user", async () => {
    const uniqueUsername = "testuser_create_" + Date.now();
    const uniqueEmail = "test_create_" + Date.now() + "@example.com";
    
    const result = await authLocal.createLocalUser(
      uniqueUsername,
      uniqueEmail,
      testPassword,
      "Test User",
      "parent"
    );

    expect(result).toBeDefined();
    expect(result[0].insertId).toBeGreaterThan(0);
  });

  it("should find user by username", async () => {
    const uniqueUsername = "testuser_find_" + Date.now();
    const uniqueEmail = "test_find_" + Date.now() + "@example.com";
    
    // First create the user
    await authLocal.createLocalUser(
      uniqueUsername,
      uniqueEmail,
      testPassword,
      "Test User",
      "parent"
    );

    // Then find it
    const user = await authLocal.findUserByUsername(uniqueUsername);

    expect(user).toBeDefined();
    expect(user?.username).toBe(uniqueUsername);
    expect(user?.email).toBe(uniqueEmail);
    expect(user?.status).toBe("parent");
    expect(user?.loginMethod).toBe("local");
  });

  it("should authenticate user with correct credentials", async () => {
    const uniqueUsername = "testuser_auth_" + Date.now();
    const uniqueEmail = "test_auth_" + Date.now() + "@example.com";
    
    // First create the user
    await authLocal.createLocalUser(
      uniqueUsername,
      uniqueEmail,
      testPassword,
      "Test User",
      "parent"
    );

    // Then authenticate
    const user = await authLocal.authenticateUser(uniqueUsername, testPassword);

    expect(user).toBeDefined();
    expect(user?.username).toBe(uniqueUsername);
    expect(user?.email).toBe(uniqueEmail);
  });

  it("should reject authentication with wrong password", async () => {
    const uniqueUsername = "testuser_wrongpass_" + Date.now();
    const uniqueEmail = "test_wrongpass_" + Date.now() + "@example.com";
    
    // First create the user
    await authLocal.createLocalUser(
      uniqueUsername,
      uniqueEmail,
      testPassword,
      "Test User",
      "parent"
    );

    // Then try to authenticate with wrong password
    const user = await authLocal.authenticateUser(uniqueUsername, "WrongPassword");

    expect(user).toBeNull();
  });

  it("should reject authentication with non-existent user", async () => {
    const user = await authLocal.authenticateUser(
      "nonexistent_user_" + Date.now(),
      testPassword
    );

    expect(user).toBeNull();
  });

  it("should create user with hashed password", async () => {
    const uniqueUsername = "testuser_hash_" + Date.now();
    const uniqueEmail = "test_hash_" + Date.now() + "@example.com";
    
    const result = await authLocal.createLocalUser(
      uniqueUsername,
      uniqueEmail,
      testPassword,
      "Test User",
      "parent"
    );

    expect(result).toBeDefined();

    // Verify the user was created with a hashed password
    const user = await authLocal.findUserByUsername(uniqueUsername);
    expect(user?.passwordHash).toBeDefined();
    expect(user?.passwordHash).not.toBe(testPassword);

    // Verify the password hash is valid
    const isValid = await authLocal.verifyPassword(
      testPassword,
      user?.passwordHash || ""
    );
    expect(isValid).toBe(true);
  });
});
