import bcrypt from "bcrypt";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

const SALT_ROUNDS = 10;

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Find user by username
 */
export async function findUserByUsername(username: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Create a new local user
 */
export async function createLocalUser(
  username: string,
  email: string,
  password: string,
  name: string,
  status: "parent" | "child" = "parent"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const passwordHash = await hashPassword(password);

  const result = await db.insert(users).values({
    username,
    email,
    passwordHash,
    name,
    status,
    loginMethod: "local",
    role: "user",
  });

  return result;
}

/**
 * Authenticate user with username and password
 */
export async function authenticateUser(username: string, password: string) {
  const user = await findUserByUsername(username);

  if (!user || !user.passwordHash) {
    return null;
  }

  const isPasswordValid = await verifyPassword(password, user.passwordHash);

  if (!isPasswordValid) {
    return null;
  }

  return user;
}
