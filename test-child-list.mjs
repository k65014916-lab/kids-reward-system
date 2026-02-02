import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";

const db = drizzle(process.env.DATABASE_URL);

// Simulate Лиза calling child.list
const userId = 331135;

// Get user
const userResult = await db.execute(`SELECT id, name, status FROM users WHERE id = ${userId}`);
const user = userResult[0][0];
console.log("User:", user);

if (user.status === 'child') {
  console.log("\nUser is a child, calling getChildByUserId...");
  const childResult = await db.execute(`SELECT * FROM children WHERE userId = ${userId}`);
  console.log("Result:", childResult[0]);
  
  if (childResult[0].length > 0) {
    console.log("\n✓ child.list would return:", JSON.stringify(childResult[0], null, 2));
  } else {
    console.log("\n✗ child.list would return: []");
  }
} else {
  console.log("User is not a child");
}

process.exit(0);
